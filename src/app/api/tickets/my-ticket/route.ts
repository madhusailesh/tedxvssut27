// src/app/api/tickets/my-ticket/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/mongodb";
import { verifySessionToken, SESSION_COOKIE_NAME } from "@/lib/jwt";
import Ticket from "@/models/Ticket";

// export const dynamic = "force-dynamic"; // Cache disable karne ke liye

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = token ? await verifySessionToken(token) : null;

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    // Sirf userId aur paymentStatus check karein (kitDistributed kuch bhi ho, ticket dikhega)
    const paidTicket = await Ticket.findOne({
      userId: session.userId,
      paymentStatus: "paid",
    }).lean();

    if (paidTicket) {
      return NextResponse.json({ hasPaidTicket: true, ticket: paidTicket });
    }

    return NextResponse.json({ hasPaidTicket: false, ticket: null });
  } catch (err) {
    console.error("MY_TICKET_ERROR:", err);
    return NextResponse.json({ error: "Failed to fetch ticket" }, { status: 500 });
  }
}