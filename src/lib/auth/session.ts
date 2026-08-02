import { cookies } from "next/headers";

export type UserRole = "STUDENT" | "FOUNDER" | "ADMIN";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string | null;
}

/**
 * Verify the custom JWT token from cookies against the backend server and return the session user.
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("cbit_session")?.value;
    if (!token) return null;

    // Verify token by querying the Express backend
    const res = await fetch("http://localhost:5001/api/auth/me", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) return null;

    const data = await res.json();
    return {
      id: data.user.id,
      email: data.user.email,
      name: data.user.name,
      role: data.user.role as UserRole,
      avatarUrl: data.user.avatarUrl || null,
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
