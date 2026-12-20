// Backup server-to-server webhook: agar payment katne ke baad student ka browser crash ho jaye ya net chala jaye, toh Razorpay seedha is route ko hit karke ticket generate kar dega.

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { signQrToken } from "@/lib/jwt";
import { sendTicketConfirmationEmail } from "@/lib/mailer";
import { TicketTierKey } from "@/lib/constants";
import Ticket from "@/models/Ticket";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") || "";

    if (!verifyWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody);

    if (event.event === "payment.captured" || event.event === "order.paid") {
      const payment = event.payload.payment?.entity;
      const orderId = payment?.order_id;
      const paymentId = payment?.id;

      if (!orderId) {
        return NextResponse.json({ status: "ignored" });
      }

      await connectDB();

      const ticket = await Ticket.findOne({ razorpayOrderId: orderId });
      if (!ticket || ticket.paymentStatus === "paid") {
        return NextResponse.json({ status: "already_processed" });
      }

      const qrToken = await signQrToken({
        ticketId: ticket.ticketId,
        userId: ticket.userId.toString(),
      });

      ticket.razorpayPaymentId = paymentId;
      ticket.paymentStatus = "paid";
      ticket.qrToken = qrToken;
      await ticket.save();

      try {
        await sendTicketConfirmationEmail({
          to: ticket.attendeeSnapshot.email,
          name: ticket.attendeeSnapshot.name,
          ticketId: ticket.ticketId,
          tier: ticket.tier as TicketTierKey,
          qrToken,
        });
      } catch (emailErr) {
        console.error("WEBHOOK_EMAIL_ERROR:", emailErr);
      }
    }

    return NextResponse.json({ status: "ok" });
  } catch (err) {
    console.error("WEBHOOK_ERROR:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}