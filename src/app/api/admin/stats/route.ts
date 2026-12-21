import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Ticket from "@/models/Ticket";
import ScanLog from "@/models/ScanLog";

export async function GET() {
  try {
    await connectDB();

    const [
      totalPaidTickets,
      totalPendingTickets,
      totalEntriesMarked,
      totalKitsDistributed,
      revenueResult,
      recentScans,
    ] = await Promise.all([
      Ticket.countDocuments({ paymentStatus: "paid" }),
      Ticket.countDocuments({ paymentStatus: "pending" }),
      Ticket.countDocuments({ paymentStatus: "paid", entryCount: { $gt: 0 } }),
      Ticket.countDocuments({ paymentStatus: "paid", kitDistributed: true }),
      Ticket.aggregate([
        { $match: { paymentStatus: "paid" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      ScanLog.find().sort({ timestamp: -1 }).limit(10).lean(),
    ]);

    return NextResponse.json({
      totalPaidTickets,
      totalPendingTickets,
      totalEntriesMarked,
      totalKitsDistributed,
      totalRevenue: revenueResult[0]?.total || 0,
      recentScans,
    });
  } catch (err) {
    console.error("ADMIN_STATS_ERROR:", err);
    return NextResponse.json({ error: "Failed to load statistics" }, { status: 500 });
  }
}