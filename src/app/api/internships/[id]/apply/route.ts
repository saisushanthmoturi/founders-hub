import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { supabase } from "@/lib/firebase/admin";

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

    // 1. Fetch Internship Details
    const { data: internData, error: intError } = await supabase
      .from("internships")
      .select("*")
      .eq("id", internshipId)
      .maybeSingle();

    if (intError || !internData) {
      return NextResponse.json({ error: "Internship role not found" }, { status: 404 });
    }

    // 2. Check if already applied
    const { data: existingApp } = await supabase
      .from("applications")
      .select("*")
      .eq("internship_id", internshipId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingApp) {
      return NextResponse.json(
        { error: "You have already applied for this role." },
        { status: 400 },
      );
    }

    // 3. Create Application
    const { data: appData, error: appError } = await supabase
      .from("applications")
      .insert([{
        internship_id: internshipId,
        user_id: user.id,
        status: "Applied",
      }])
      .select("id")
      .single();

    if (appError) throw appError;

    // 4. Notify user
    await supabase
      .from("notifications")
      .insert([{
        user_id: user.id,
        title: "Application submitted",
        detail: `Your application for ${internData.title} at ${internData.company} has been received.`,
        type: "application",
        read: false,
      }]);

    return NextResponse.json({ success: true, application: { id: appData.id } });
  } catch (error) {
    console.error("Apply Internship API Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
