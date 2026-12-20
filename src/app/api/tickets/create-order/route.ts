import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { verifySessionToken, SESSION_COOKIE_NAME } from "@/lib/jwt";
import { TICKET_TIERS, TicketTierKey } from "@/lib/constants";
import { razorpay } from "@/lib/razorpay";
import User from "@/models/User";
import Ticket from "@/models/Ticket";

const orderSchema = z.object({
  tier: z.enum(["399", "499", "599"]),
  phone: z.string().min(10).optional(),
  college: z.string().min(2).optional(),
  branch: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = token ? await verifySessionToken(token) : null;

    if (!session) {
      return NextResponse.json({ error: "Please login first" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid ticket tier or details" }, { status: 400 });
    }

    await connectDB();

    // 1. Strict 1-Ticket Limit Check
    const existingPaid = await Ticket.findOne({
      userId: session.userId,
      paymentStatus: "paid",
    });

    if (existingPaid) {
      return NextResponse.json(
        { error: "You already have a confirmed ticket for this account." },
        { status: 409 }
      );
    }

    const user = await User.findById(session.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Update profile fields if user edited them during checkout
    const phone = parsed.data.phone || user.phone;
    const college = parsed.data.college || user.college;
    const branch = parsed.data.branch ?? user.branch ?? "";

    const tierKey = parsed.data.tier as TicketTierKey;
    const tierConfig = TICKET_TIERS[tierKey];
    const amountInPaise = tierConfig.price * 100;

    // 2. Create Razorpay Order
    const shortId = crypto.randomBytes(3).toString("hex").toUpperCase();
    const tempTicketId = `TEDX27-${shortId}`;

    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: tempTicketId,
      notes: {
        userId: user._id.toString(),
        tier: tierKey,
      },
    });

    // 3. Create Pending Booking in MongoDB
    const ticket = await Ticket.create({
      userId: user._id,
      ticketId: tempTicketId,
      tier: tierKey,
      amount: tierConfig.price,
      attendeeSnapshot: {
        name: user.name,
        email: user.email,
        phone,
        college,
        branch,
      },
      razorpayOrderId: razorpayOrder.id,
      paymentStatus: "pending",
    });

    return NextResponse.json({
      orderId: razorpayOrder.id,
      amount: amountInPaise,
      currency: "INR",
      ticketId: ticket.ticketId,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      prefill: {
        name: user.name,
        email: user.email,
        contact: phone,
      },
    });
  } catch (err) {
    console.error("CREATE_ORDER_ERROR:", err);
    return NextResponse.json({ error: "Failed to create booking order" }, { status: 500 });
  }
}