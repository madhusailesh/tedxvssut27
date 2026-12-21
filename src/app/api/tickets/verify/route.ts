import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { verifySessionToken, signQrToken, SESSION_COOKIE_NAME } from "@/lib/jwt";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { sendTicketConfirmationEmail } from "@/lib/mailer";
import { TicketTierKey } from "@/lib/constants";
import Ticket from "@/models/Ticket";

const verifySchema = z.object({
  razorpay_order_id: z.string(),
  razorpay_payment_id: z.string(),
  razorpay_signature: z.string(),
});

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = token ? await verifySessionToken(token) : null;

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Missing payment verification fields" }, { status: 400 });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

    // 1. Verify HMAC Signature
    const isValid = verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    await connectDB();

    if (!isValid) {
      await Ticket.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id, userId: session.userId },
        { paymentStatus: "failed" }
      );
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }

    const ticket = await Ticket.findOne({
      razorpayOrderId: razorpay_order_id,
      userId: session.userId,
    });

    if (!ticket) {
      return NextResponse.json({ error: "Booking record not found" }, { status: 404 });
    }

    // Idempotency check (in case webhook already confirmed it)
    if (ticket.paymentStatus === "paid" && ticket.qrToken) {
      return NextResponse.json({
        message: "Payment already verified",
        ticketId: ticket.ticketId,
      });
    }

    // 2. Generate Tamper-Proof QR Token & Mark Paid
    const qrToken = await signQrToken({
      ticketId: ticket.ticketId,
      userId: ticket.userId.toString(),
    });

    ticket.razorpayPaymentId = razorpay_payment_id;
    ticket.razorpaySignature = razorpay_signature;
    ticket.paymentStatus = "paid";
    ticket.qrToken = qrToken;
    await ticket.save();

    // 3. Send Confirmation Email (non-blocking fail-safe)
    try {
      await sendTicketConfirmationEmail({
        to: ticket.attendeeSnapshot.email,
        name: ticket.attendeeSnapshot.name,
        ticketId: ticket.ticketId,
        tier: ticket.tier as TicketTierKey,
        qrToken,
      });
    } catch (emailErr) {
      console.error("EMAIL_SEND_ERROR:", emailErr);
    }

    return NextResponse.json({
      message: "Payment verified and ticket issued",
      ticketId: ticket.ticketId,
    });
  } catch (err) {
    console.error("VERIFY_PAYMENT_ERROR:", err);
    return NextResponse.json({ error: "Payment verification failed" }, { status: 500 });
  }
}