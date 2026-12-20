import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { connectDB } from "@/lib/mongodb";
import Ticket from "@/models/Ticket";
import ScanLog from "@/models/ScanLog";

export async function GET() {
  try {
    await connectDB();

    const [tickets, logs] = await Promise.all([
      Ticket.find().sort({ createdAt: -1 }).lean(),
      ScanLog.find().sort({ timestamp: -1 }).lean(),
    ]);

    const attendeeRows = tickets.map((t) => ({
      "Ticket ID": t.ticketId,
      "Name": t.attendeeSnapshot?.name || "",
      "Email": t.attendeeSnapshot?.email || "",
      "Phone": t.attendeeSnapshot?.phone || "",
      "College": t.attendeeSnapshot?.college || "",
      "Branch": t.attendeeSnapshot?.branch || "",
      "Tier": `₹${t.tier}`,
      "Amount": t.amount,
      "Payment Status": t.paymentStatus,
      "Razorpay Payment ID": t.razorpayPaymentId || "",
      "Entry Count": t.entryCount || 0,
      "Last Entry At": t.lastEntryAt ? new Date(t.lastEntryAt).toLocaleString("en-IN") : "",
      "Kit Distributed": t.kitDistributed ? "Yes" : "No",
      "Kit Distributed At": t.kitDistributedAt
        ? new Date(t.kitDistributedAt).toLocaleString("en-IN")
        : "",
      "Booked At": t.createdAt ? new Date(t.createdAt).toLocaleString("en-IN") : "",
    }));

    const scanLogRows = logs.map((l) => ({
      "Ticket ID": l.ticketId || "N/A",
      "Scan Type": l.scanType,
      "Status": l.status,
      "Message": l.message,
      "Timestamp": new Date(l.timestamp).toLocaleString("en-IN"),
    }));

    const workbook = XLSX.utils.book_new();
    const attendeeSheet = XLSX.utils.json_to_sheet(attendeeRows);
    const scanLogSheet = XLSX.utils.json_to_sheet(scanLogRows);

    XLSX.utils.book_append_sheet(workbook, attendeeSheet, "Attendees");
    XLSX.utils.book_append_sheet(workbook, scanLogSheet, "Scan Logs");

    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="TEDxVSSUT-Report-${Date.now()}.xlsx"`,
      },
    });
  } catch (err) {
    console.error("ADMIN_EXPORT_ERROR:", err);
    return NextResponse.json({ error: "Failed to export Excel report" }, { status: 500 });
  }
}