import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { adminDb } from "@/lib/firebase/admin";
import { Collections } from "@/lib/firebase/collections";
import { FieldValue } from "firebase-admin/firestore";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 });
    }

    const { slotId } = await request.json();
    if (!slotId) {
      return NextResponse.json({ error: "Slot ID required" }, { status: 400 });
    }

    const slotRef = adminDb.collection(Collections.OFFICE_HOUR_SLOTS).doc(slotId);
    const slotDoc = await slotRef.get();

    if (!slotDoc.exists) {
      return NextResponse.json({ error: "Office hour slot not found" }, { status: 404 });
    }

    const slotData = slotDoc.data()!;

    if (slotData.seatsLeft <= 0) {
      return NextResponse.json({ error: "No seats left for this slot" }, { status: 400 });
    }

    // Check for existing booking
    const existingSnap = await adminDb
      .collection(Collections.OFFICE_HOUR_BOOKINGS)
      .where("slotId", "==", slotId)
      .where("userId", "==", user.id)
      .limit(1)
      .get();

    if (!existingSnap.empty) {
      return NextResponse.json({ error: "You have already booked this slot" }, { status: 400 });
    }

    // Use a transaction for atomic seat decrement
    const result = await adminDb.runTransaction(async (transaction) => {
      const freshSlot = await transaction.get(slotRef);
      const freshData = freshSlot.data()!;

      if (freshData.seatsLeft <= 0) {
        throw new Error("No seats left");
      }

      // Create booking
      const bookingRef = adminDb.collection(Collections.OFFICE_HOUR_BOOKINGS).doc();
      transaction.set(bookingRef, {
        slotId,
        userId: user.id,
        bookedAt: new Date().toISOString(),
      });

      // Decrement seats
      transaction.update(slotRef, {
        seatsLeft: FieldValue.increment(-1),
      });

      return freshData.seatsLeft - 1;
    });

    // Look up founder name for notification
    let founderName = "a founder";
    if (slotData.founderProfileId) {
      const fpDoc = await adminDb
        .collection(Collections.FOUNDER_PROFILES)
        .doc(slotData.founderProfileId)
        .get();
      if (fpDoc.exists) {
        founderName = fpDoc.data()?.name || founderName;
      }
    }

    // Create notification
    await adminDb.collection(Collections.NOTIFICATIONS).add({
      userId: user.id,
      title: "Office hour booked",
      detail: `You booked an office hour with ${founderName} on "${slotData.topic}".`,
      type: "office-hour",
      read: false,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, seatsLeft: result });
  } catch (error) {
    console.error("Office Hour Booking API Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
