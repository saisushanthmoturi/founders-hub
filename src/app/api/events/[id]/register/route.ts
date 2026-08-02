import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { supabase } from "@/lib/firebase/admin";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: eventId } = await params;
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 });
    }

    // 1. Fetch Event Details
    const { data: eventData, error: evError } = await supabase
      .from("events")
      .select("*")
      .eq("id", eventId)
      .maybeSingle();

    if (evError || !eventData) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // 2. Check existing registration
    const { data: existingReg } = await supabase
      .from("event_registrations")
      .select("*")
      .eq("event_id", eventId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingReg) {
      // Unregister / cancel RSVP
      const { error: delError } = await supabase
        .from("event_registrations")
        .delete()
        .eq("id", existingReg.id);

      if (delError) throw delError;

      const newRegCount = Math.max(0, eventData.registered - 1);
      const { error: updateError } = await supabase
        .from("events")
        .update({ registered: newRegCount })
        .eq("id", eventId);

      if (updateError) throw updateError;

      return NextResponse.json({
        registered: false,
        registeredCount: newRegCount,
      });
    }

    // 3. Check capacity
    if (eventData.registered >= eventData.seats) {
      return NextResponse.json({ error: "Event is fully booked" }, { status: 400 });
    }

    // 4. Create registration
    const { error: insError } = await supabase
      .from("event_registrations")
      .insert([{
        event_id: eventId,
        user_id: user.id,
      }]);

    if (insError) throw insError;

    const newRegCount = eventData.registered + 1;
    const { error: updateError } = await supabase
      .from("events")
      .update({ registered: newRegCount })
      .eq("id", eventId);

    if (updateError) throw updateError;

    // 5. Send notification
    await supabase
      .from("notifications")
      .insert([{
        user_id: user.id,
        title: "Event registration confirmed",
        detail: `You are registered for ${eventData.title}.`,
        type: "event",
        read: false,
      }]);

    return NextResponse.json({
      registered: true,
      registeredCount: newRegCount,
    });
  } catch (error) {
    console.error("Register Event API Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
