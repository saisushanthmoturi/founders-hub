import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { Collections } from "@/lib/firebase/collections";
import { setAuthCookie } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const { idToken, name, role = "STUDENT" } = await request.json();
    if (!idToken || !name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Verify the Firebase ID token
    const decoded = await adminAuth.verifyIdToken(idToken);
    const uid = decoded.uid;

    // Check if user profile already exists
    const existingDoc = await adminDb.collection(Collections.USERS).doc(uid).get();
    if (existingDoc.exists) {
      return NextResponse.json({ error: "User profile already exists" }, { status: 400 });
    }

    // Create user profile in Firestore
    const sanitizedRole = role === "FOUNDER" || role === "ADMIN" ? role : "STUDENT";
    const userProfile = {
      email: (decoded.email || "").toLowerCase().trim(),
      name,
      role: sanitizedRole,
      avatarUrl: null,
      headline: "",
      program: "",
      year: "",
      linkedIn: "",
      github: "",
      resumeUrl: "",
      skills: [],
      projects: [],
      startupInterests: [],
      savedStartupSlugs: [],
      createdAt: new Date().toISOString(),
    };

    await adminDb.collection(Collections.USERS).doc(uid).set(userProfile);

    const sessionUser = {
      id: uid,
      email: userProfile.email,
      name: userProfile.name,
      role: userProfile.role,
      avatarUrl: null,
    };

    await setAuthCookie(idToken);
    return NextResponse.json({ user: sessionUser }, { status: 201 });
  } catch (error) {
    console.error("Register API Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
