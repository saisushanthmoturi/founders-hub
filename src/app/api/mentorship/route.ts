import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { supabase } from "@/lib/firebase/admin";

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

    // 1. Find founder profile by slug
    const { data: fp, error: fpError } = await supabase
      .from("founder_profiles")
      .select("user_id")
      .eq("slug", founderSlug)
      .maybeSingle();

    if (fpError || !fp) {
      return NextResponse.json({ error: "Founder profile not found" }, { status: 404 });
    }

    // 2. Fetch founder name
    const { data: founderUser } = await supabase
      .from("users")
      .select("name")
      .eq("id", fp.user_id)
      .maybeSingle();
    
    const founderName = founderUser ? founderUser.name : "founder";

    // 3. Create mentorship request
    const { data: reqData, error: reqError } = await supabase
      .from("mentorship_requests")
      .insert([{
        student_id: user.id,
        founder_profile_id: fp.user_id,
        topic: topic,
        status: "Pending",
      }])
      .select("id")
      .single();

    if (reqError) throw reqError;

    // 4. Notify student
    await supabase
      .from("notifications")
      .insert([{
        user_id: user.id,
        title: "Mentorship request sent",
        detail: `Your request to ${founderName} regarding "${topic}" has been submitted.`,
        type: "mentorship",
        read: false,
      }]);

    return NextResponse.json({ success: true, requestItem: { id: reqData.id } });
  } catch (error) {
    console.error("Mentorship Request API Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
