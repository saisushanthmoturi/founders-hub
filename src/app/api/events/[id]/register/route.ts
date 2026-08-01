import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { adminDb } from "@/lib/firebase/admin";
import { Collections } from "@/lib/firebase/collections";
import { FieldValue } from "firebase-admin/firestore";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: eventId } = await params;
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 });
    }

    const eventRef = adminDb.collection(Collections.EVENTS).doc(eventId);
    const eventDoc = await eventRef.get();

    if (!eventDoc.exists) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const eventData = eventDoc.data()!;

    // Check capacity
    if (eventData.registeredCount >= eventData.seats) {
      return NextResponse.json({ error: "Event is fully booked" }, { status: 400 });
    }

    // Check existing registration
    const existingSnap = await adminDb
      .collection(Collections.EVENT_REGISTRATIONS)
      .where("eventId", "==", eventId)
      .where("userId", "==", user.id)
      .limit(1)
      .get();

    if (!existingSnap.empty) {
      // Unregister / cancel RSVP
      const regDoc = existingSnap.docs[0];
      await adminDb.collection(Collections.EVENT_REGISTRATIONS).doc(regDoc.id).delete();
      await eventRef.update({ registeredCount: FieldValue.increment(-1) });
      return NextResponse.json({
        registered: false,
        registeredCount: eventData.registeredCount - 1,
      });
    }

    // Create registration
    await adminDb.collection(Collections.EVENT_REGISTRATIONS).add({
      eventId,
      userId: user.id,
      registeredAt: new Date().toISOString(),
    });

    await eventRef.update({ registeredCount: FieldValue.increment(1) });

    // Send notification
    await adminDb.collection(Collections.NOTIFICATIONS).add({
      userId: user.id,
      title: "Event registration confirmed",
      detail: `You are registered for ${eventData.title}.`,
      type: "event",
      read: false,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      registered: true,
      registeredCount: eventData.registeredCount + 1,
    });
  } catch (error) {
    console.error("Register Event API Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
