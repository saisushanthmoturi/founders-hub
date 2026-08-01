import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { adminDb } from "@/lib/firebase/admin";
import { Collections } from "@/lib/firebase/collections";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: internshipId } = await params;
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 });
    }

    const internDoc = await adminDb
      .collection(Collections.INTERNSHIPS)
      .doc(internshipId)
      .get();

    if (!internDoc.exists) {
      return NextResponse.json({ error: "Internship role not found" }, { status: 404 });
    }

    const internData = internDoc.data()!;

    // Check if already applied
    const existingSnap = await adminDb
      .collection(Collections.APPLICATIONS)
      .where("internshipId", "==", internshipId)
      .where("userId", "==", user.id)
      .limit(1)
      .get();

    if (!existingSnap.empty) {
      return NextResponse.json(
        { error: "You have already applied for this role." },
        { status: 400 },
      );
    }

    const appRef = await adminDb.collection(Collections.APPLICATIONS).add({
      internshipId,
      userId: user.id,
      status: "Applied",
      appliedAt: new Date().toISOString(),
    });

    // Notify user
    await adminDb.collection(Collections.NOTIFICATIONS).add({
      userId: user.id,
      title: "Application submitted",
      detail: `Your application for ${internData.title} at ${internData.company} has been received.`,
      type: "application",
      read: false,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, application: { id: appRef.id } });
  } catch (error) {
    console.error("Apply Internship API Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
