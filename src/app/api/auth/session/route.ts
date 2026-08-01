import { NextResponse } from "next/server";
import { setAuthCookie, clearAuthCookie } from "@/lib/auth/session";

/**
 * POST — Store Firebase ID token in HTTP-only cookie
 */
export async function POST(request: Request) {
  try {
    const { idToken } = await request.json();
    if (!idToken) {
      return NextResponse.json({ error: "Token required" }, { status: 400 });
    }
    await setAuthCookie(idToken);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

/**
 * DELETE — Clear the session cookie
 */
export async function DELETE() {
  await clearAuthCookie();
  return NextResponse.json({ success: true });
}
