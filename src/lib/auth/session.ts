import { cookies } from "next/headers";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { Collections } from "@/lib/firebase/collections";

export type UserRole = "STUDENT" | "FOUNDER" | "ADMIN";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string | null;
}

/**
 * Verify the Firebase ID token from cookies and return the session user.
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("cbit_session")?.value;
    if (!token) return null;

    const decoded = await adminAuth.verifyIdToken(token);
    const uid = decoded.uid;

    // Fetch the user profile from Firestore
    const userDoc = await adminDb.collection(Collections.USERS).doc(uid).get();
    if (!userDoc.exists) return null;

    const data = userDoc.data()!;
    return {
      id: uid,
      email: data.email || decoded.email || "",
      name: data.name || decoded.name || "",
      role: (data.role as UserRole) || "STUDENT",
      avatarUrl: data.avatarUrl || null,
    };
  } catch {
    return null;
  }
}

/**
 * Set the Firebase ID token as an HTTP-only cookie.
 */
export async function setAuthCookie(idToken: string) {
  const cookieStore = await cookies();
  cookieStore.set("cbit_session", idToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60, // 7 days
    path: "/",
  });
}

/**
 * Clear the session cookie.
 */
export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.set("cbit_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
}
