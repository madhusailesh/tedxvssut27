import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { verifySessionToken, verifyQrToken, SESSION_COOKIE_NAME } from "@/lib/jwt";
import Ticket from "@/models/Ticket";
import ScanLog from "@/models/ScanLog";

const scanSchema = z.object({
  action: z.enum(["lookup", "entry", "kit"]),
  qrToken: z.string().optional(),
  ticketId: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = sessionToken ? await verifySessionToken(sessionToken) : null;

    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = scanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid scan request" }, { status: 400 });
    }

    const { action, qrToken, ticketId: manualTicketId } = parsed.data;

    let resolvedTicketId = manualTicketId?.trim().toUpperCase();

    // If QR token was scanned, verify its HMAC signature first
    if (qrToken) {
      const qrPayload = await verifyQrToken(qrToken);
      if (!qrPayload) {
        await connectDB();
        await ScanLog.create({
          scannedToken: qrToken.slice(0, 64),
          scanType: action,
          status: "invalid",
          message: "Tampered or invalid QR code signature",
          scannedBy: session.userId,
        });
        return NextResponse.json(
          { status: "invalid", message: "Invalid or forged QR code" },
          { status: 400 }
        );
      }
      resolvedTicketId = qrPayload.ticketId;
    }

    if (!resolvedTicketId) {
      return NextResponse.json({ error: "Provide a QR code or Ticket ID" }, { status: 400 });
    }

    await connectDB();

    const ticket = await Ticket.findOne({ ticketId: resolvedTicketId });

    // 1. Ticket does not exist
    if (!ticket) {
      await ScanLog.create({
        ticketId: resolvedTicketId,
        scanType: action,
        status: "invalid",
        message: "Ticket ID not found in database",
        scannedBy: session.userId,
      });
      return NextResponse.json(
        { status: "invalid", message: "Invalid Ticket — Not Found" },
        { status: 404 }
      );
    }

    // 2. Payment not confirmed
    if (ticket.paymentStatus !== "paid") {
      await ScanLog.create({
        ticketId: ticket.ticketId,
        scanType: action,
        status: "unpaid",
        message: `Payment status is ${ticket.paymentStatus}`,
        scannedBy: session.userId,
      });
      return NextResponse.json(
        {
          status: "unpaid",
          message: "Payment Not Confirmed",
          ticket: {
            ticketId: ticket.ticketId,
            paymentStatus: ticket.paymentStatus,
            attendeeSnapshot: ticket.attendeeSnapshot,
          },
        },
        { status: 400 }
      );
    }

    // 3. Action: LOOKUP (Display attendee details)
    if (action === "lookup") {
      return NextResponse.json({
        status: "valid",
        message: "Valid Paid Ticket",
        ticket: {
          ticketId: ticket.ticketId,
          tier: ticket.tier,
          amount: ticket.amount,
          paymentStatus: ticket.paymentStatus,
          attendeeSnapshot: ticket.attendeeSnapshot,
          entryCount: ticket.entryCount,
          lastEntryAt: ticket.lastEntryAt,
          kitDistributed: ticket.kitDistributed,
          kitDistributedAt: ticket.kitDistributedAt,
        },
      });
    }

    // 4. Action: ENTRY (Valid every time for paid tickets)
    if (action === "entry") {
      const updated = await Ticket.findOneAndUpdate(
        { ticketId: ticket.ticketId, paymentStatus: "paid" },
        { $inc: { entryCount: 1 }, $set: { lastEntryAt: new Date() } },
        { new: true }
      );

      await ScanLog.create({
        ticketId: ticket.ticketId,
        scanType: "entry",
        status: "success",
        message: `Entry marked (#${updated?.entryCount})`,
        scannedBy: session.userId,
      });

      return NextResponse.json({
        status: "success",
        message: "Entry Successful",
        ticket: {
          ticketId: updated?.ticketId,
          entryCount: updated?.entryCount,
          lastEntryAt: updated?.lastEntryAt,
          kitDistributed: updated?.kitDistributed,
          attendeeSnapshot: updated?.attendeeSnapshot,
        },
      });
    }

    // 5. Action: KIT (Atomic one-time distribution)
    if (action === "kit") {
      const updated = await Ticket.findOneAndUpdate(
        { ticketId: ticket.ticketId, paymentStatus: "paid", kitDistributed: false },
        { $set: { kitDistributed: true, kitDistributedAt: new Date() } },
        { new: true }
      );

      if (!updated) {
        await ScanLog.create({
          ticketId: ticket.ticketId,
          scanType: "kit",
          status: "duplicate_kit",
          message: "Duplicate kit scan blocked — kit already distributed",
          scannedBy: session.userId,
        });

        return NextResponse.json(
          {
            status: "duplicate_kit",
            message: "Kit Already Distributed!",
            ticket: {
              ticketId: ticket.ticketId,
              kitDistributed: true,
              kitDistributedAt: ticket.kitDistributedAt,
              attendeeSnapshot: ticket.attendeeSnapshot,
            },
          },
          { status: 409 }
        );
      }

      await ScanLog.create({
        ticketId: ticket.ticketId,
        scanType: "kit",
        status: "success",
        message: "Delegate kit distributed",
        scannedBy: session.userId,
      });

      return NextResponse.json({
        status: "success",
        message: "Kit Distribution Successful",
        ticket: {
          ticketId: updated.ticketId,
          kitDistributed: true,
          kitDistributedAt: updated.kitDistributedAt,
          attendeeSnapshot: updated.attendeeSnapshot,
        },
      });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    console.error("ADMIN_SCAN_ERROR:", err);
    return NextResponse.json({ error: "Scan operation failed" }, { status: 500 });
  }
}