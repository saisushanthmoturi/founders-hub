import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { adminDb } from "@/lib/firebase/admin";
import { Collections } from "@/lib/firebase/collections";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 });
    }

    const { founderSlug, topic, message } = await request.json();
    if (!founderSlug || !topic) {
      return NextResponse.json({ error: "Founder and topic required" }, { status: 400 });
    }

    // Find founder profile by slug
    const founderSnap = await adminDb
      .collection(Collections.FOUNDER_PROFILES)
      .where("slug", "==", founderSlug)
      .limit(1)
      .get();

    if (founderSnap.empty) {
      return NextResponse.json({ error: "Founder profile not found" }, { status: 404 });
    }

    const founderDoc = founderSnap.docs[0];
    const founderData = founderDoc.data();

    // Create mentorship request
    const requestRef = await adminDb.collection(Collections.MENTORSHIP_REQUESTS).add({
      studentId: user.id,
      founderProfileId: founderDoc.id,
      topic,
      message: message || null,
      status: "Pending",
      createdAt: new Date().toISOString(),
    });

    // Notify student
    await adminDb.collection(Collections.NOTIFICATIONS).add({
      userId: user.id,
      title: "Mentorship request sent",
      detail: `Your request to ${founderData.name} regarding "${topic}" has been submitted.`,
      type: "mentorship",
      read: false,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, requestItem: { id: requestRef.id } });
  } catch (error) {
    console.error("Mentorship Request API Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
