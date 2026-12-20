import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken, SESSION_COOKIE_NAME } from "@/lib/jwt";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Ticket from "@/models/Ticket";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!token) {
      return NextResponse.json({ authenticated: false, user: null, hasPaidTicket: false });
    }

    const session = await verifySessionToken(token);
    if (!session) {
      return NextResponse.json({ authenticated: false, user: null, hasPaidTicket: false });
    }

    await connectDB();

    const user = await User.findById(session.userId).select("-passwordHash").lean();
    if (!user) {
      return NextResponse.json({ authenticated: false, user: null, hasPaidTicket: false });
    }

    const paidTicket = await Ticket.findOne({
      userId: user._id,
      paymentStatus: "paid",
    })
      .select("ticketId tier")
      .lean();

    return NextResponse.json({
      authenticated: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        college: user.college,
        branch: user.branch,
        role: user.role,
      },
      hasPaidTicket: Boolean(paidTicket),
      ticketId: paidTicket?.ticketId || null,
    });
  } catch (err) {
    console.error("AUTH_ME_ERROR:", err);
    return NextResponse.json({ authenticated: false, user: null, hasPaidTicket: false });
  }
}