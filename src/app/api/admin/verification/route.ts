import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { adminDb } from "@/lib/firebase/admin";
import { Collections } from "@/lib/firebase/collections";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
  }

  const snapshot = await adminDb
    .collection(Collections.VERIFICATION_QUEUE)
    .orderBy("submittedAt", "desc")
    .get();

  const items = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const { id, action } = await request.json(); // action = 'APPROVED' | 'REJECTED'
    if (!id || !action) {
      return NextResponse.json({ error: "Item ID and action required" }, { status: 400 });
    }

    const docRef = adminDb.collection(Collections.VERIFICATION_QUEUE).doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    await docRef.update({ status: action });

    return NextResponse.json({ success: true, item: { id, status: action } });
  } catch (error) {
    console.error("Admin Verification API Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
