// Powers your Admin Attendee Table with optional search (by Name, Email, or Ticket ID).
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Ticket from "@/models/Ticket";

export async function GET(req: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim();
    const status = searchParams.get("status") || "all";

    const query: Record<string, unknown> = {};

    if (status !== "all") {
      query.paymentStatus = status;
    }

    if (search) {
      query.$or = [
        { ticketId: { $regex: search, $options: "i" } },
        { "attendeeSnapshot.name": { $regex: search, $options: "i" } },
        { "attendeeSnapshot.email": { $regex: search, $options: "i" } },
        { "attendeeSnapshot.phone": { $regex: search, $options: "i" } },
      ];
    }

    const tickets = await Ticket.find(query)
      .sort({ createdAt: -1 })
      .select("-qrToken -razorpaySignature")
      .lean();

    return NextResponse.json({ attendees: tickets });
  } catch (err) {
    console.error("ADMIN_ATTENDEES_ERROR:", err);
    return NextResponse.json({ error: "Failed to load attendees" }, { status: 500 });
  }
}