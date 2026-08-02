import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { supabase } from "@/lib/firebase/admin";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 });
    }

    const { slotId } = await request.json();
    if (!slotId) {
      return NextResponse.json({ error: "Slot ID required" }, { status: 400 });
    }

    // 1. Fetch Slot Details
    const { data: slotData, error: slotError } = await supabase
      .from("office_hour_slots")
      .select("*")
      .eq("id", slotId)
      .maybeSingle();

    if (slotError || !slotData) {
      return NextResponse.json({ error: "Office hour slot not found" }, { status: 404 });
    }

    if (slotData.seats_left <= 0) {
      return NextResponse.json({ error: "No seats left for this slot" }, { status: 400 });
    }

    // 2. Check for existing booking
    const { data: existingBooking } = await supabase
      .from("office_hour_bookings")
      .select("*")
      .eq("slot_id", slotId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingBooking) {
      return NextResponse.json({ error: "You have already booked this slot" }, { status: 400 });
    }

    // 3. Create Booking
    const { error: bookingError } = await supabase
      .from("office_hour_bookings")
      .insert([{
        slot_id: slotId,
        user_id: user.id,
      }]);

    if (bookingError) throw bookingError;

    // 4. Decrement seats left
    const newSeats = slotData.seats_left - 1;
    const { error: updateError } = await supabase
      .from("office_hour_slots")
      .update({ seats_left: newSeats })
      .eq("id", slotId);

    if (updateError) throw updateError;

    // 5. Look up founder name for notification
    let founderName = "a founder";
    if (slotData.founder_profile_id) {
      const { data: founderUser } = await supabase
        .from("users")
        .select("name")
        .eq("id", slotData.founder_profile_id)
        .maybeSingle();
      if (founderUser) {
        founderName = founderUser.name;
      }
    }

    // 6. Create notification
    await supabase
      .from("notifications")
      .insert([{
        user_id: user.id,
        title: "Office hour booked",
        detail: `You booked an office hour with ${founderName} on "${slotData.topic || "General Discussion"}".`,
        type: "office-hour",
        read: false,
      }]);

    return NextResponse.json({ success: true, seatsLeft: newSeats });
  } catch (error) {
    console.error("Office Hour Booking API Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
