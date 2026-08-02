import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { supabase } from "@/lib/firebase/admin";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
  }

  const { data: items, error } = await supabase
    .from("verification_queue")
    .select("*")
    .order("submitted_at", { ascending: false });

  if (error) {
    console.error("Fetch verification queue error:", error);
    return NextResponse.json({ items: [] });
  }

  // Format ID fields to map frontend mapping expectations
  const formattedItems = (items || []).map((item: any) => ({
    id: item.id,
    name: item.name,
    type: item.type,
    status: item.status,
    submittedAt: item.submitted_at,
  }));

  return NextResponse.json({ items: formattedItems });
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

    const { error: updateError } = await supabase
      .from("verification_queue")
      .update({ status: action })
      .eq("id", id);

    if (updateError) {
      console.error("Update verification item status error:", updateError);
      return NextResponse.json({ error: "Failed to update item" }, { status: 500 });
    }

    return NextResponse.json({ success: true, item: { id, status: action } });
  } catch (error) {
    console.error("Admin Verification API Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
