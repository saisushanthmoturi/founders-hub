import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { Collections } from "@/lib/firebase/collections";
import { setAuthCookie } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const { idToken } = await request.json();
    if (!idToken) {
      return NextResponse.json({ error: "ID token required" }, { status: 400 });
    }

    // Verify the Firebase ID token
    const decoded = await adminAuth.verifyIdToken(idToken);
    const uid = decoded.uid;

    // Fetch user profile from Firestore
    const userDoc = await adminDb.collection(Collections.USERS).doc(uid).get();
    if (!userDoc.exists) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 });
    }

    const data = userDoc.data()!;
    const sessionUser = {
      id: uid,
      email: data.email || decoded.email || "",
      name: data.name || "",
      role: data.role || "STUDENT",
      avatarUrl: data.avatarUrl || null,
    };

    await setAuthCookie(idToken);
    return NextResponse.json({ user: sessionUser });
  } catch (error) {
    console.error("Login API Error:", error);
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }
}
