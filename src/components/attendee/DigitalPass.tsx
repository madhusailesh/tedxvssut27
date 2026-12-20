"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { toPng } from "html-to-image";
import jsPDF from "jspdf";
import { Download, CheckCircle2, Clock } from "lucide-react";
import { EVENT_INFO, TICKET_TIERS, TicketTierKey } from "@/lib/constants";

interface TicketProps {
  ticket: {
    ticketId: string;
    tier: TicketTierKey;
    amount: number;
    paymentStatus: string;
    qrToken: string;
    entryCount: number;
    kitDistributed: boolean;
    attendeeSnapshot: {
      name: string;
      email: string;
      phone: string;
      college: string;
      branch: string;
    };
  };
}

export default function DigitalPass({ ticket }: TicketProps) {
  const passRef = useRef<HTMLDivElement>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [downloading, setDownloading] = useState(false);

  const tierInfo = TICKET_TIERS[ticket.tier];

  useEffect(() => {
    QRCode.toDataURL(ticket.qrToken, { width: 260, margin: 2 })
      .then(setQrDataUrl)
      .catch(console.error);
  }, [ticket.qrToken]);

  const handleDownloadImage = async () => {
    if (!passRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(passRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = `${ticket.ticketId}-TEDxVSSUT.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!passRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(passRef.current, { cacheBust: true, pixelRatio: 2 });
      const pdf = new jsPDF("p", "mm", "a4");
      const width = pdf.internal.pageSize.getWidth() - 20;
      const height = (passRef.current.offsetHeight * width) / passRef.current.offsetWidth;
      pdf.addImage(dataUrl, "PNG", 10, 20, width, height);
      pdf.save(`${ticket.ticketId}-TEDxVSSUT.pdf`);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div
        ref={passRef}
        className="bg-zinc-950 border border-red-600/40 rounded-2xl overflow-hidden text-white shadow-2xl"
      >
        {/* Header */}
        <div className="bg-red-600 px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-black tracking-tight">TEDxVSSUT</h2>
            <p className="text-xs text-red-100">{EVENT_INFO.tagline}</p>
          </div>
          <span className="bg-black/30 px-3 py-1 rounded-full text-xs font-semibold">
            {tierInfo.name} • ₹{ticket.amount}
          </span>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="bg-white p-2 rounded-xl shrink-0">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Ticket QR" className="w-36 h-36" />
              ) : (
                <div className="w-36 h-36 bg-zinc-200 animate-pulse rounded" />
              )}
            </div>

            <div className="space-y-1 text-center sm:text-left">
              <p className="text-xs text-zinc-400 uppercase tracking-wider">Ticket ID</p>
              <p className="text-2xl font-mono font-bold text-red-500">{ticket.ticketId}</p>
              <p className="text-lg font-semibold pt-2">{ticket.attendeeSnapshot.name}</p>
              <p className="text-sm text-zinc-400">{ticket.attendeeSnapshot.email}</p>
              <p className="text-sm text-zinc-400">{ticket.attendeeSnapshot.phone}</p>
              <p className="text-xs text-zinc-500">
                {ticket.attendeeSnapshot.college}
                {ticket.attendeeSnapshot.branch ? ` • ${ticket.attendeeSnapshot.branch}` : ""}
              </p>
            </div>
          </div>

          {/* Event Info */}
          <div className="border-t border-zinc-800 pt-4 text-xs text-zinc-400 flex flex-wrap justify-between gap-2">
            <span>📅 {EVENT_INFO.date}</span>
            <span>⏰ {EVENT_INFO.time}</span>
            <span>📍 {EVENT_INFO.venue}</span>
          </div>

          {/* Live Status */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="bg-zinc-900 rounded-lg p-2.5 text-center border border-zinc-800">
              <p className="text-[11px] text-zinc-400">Payment</p>
              <p className="text-xs font-semibold text-emerald-400 flex items-center justify-center gap-1 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Paid
              </p>
            </div>
            <div className="bg-zinc-900 rounded-lg p-2.5 text-center border border-zinc-800">
              <p className="text-[11px] text-zinc-400">Entry</p>
              <p className="text-xs font-semibold text-blue-400 mt-0.5">
                Valid ({ticket.entryCount}x)
              </p>
            </div>
            <div className="bg-zinc-900 rounded-lg p-2.5 text-center border border-zinc-800">
              <p className="text-[11px] text-zinc-400">Kit Status</p>
              <p
                className={`text-xs font-semibold flex items-center justify-center gap-1 mt-0.5 ${
                  ticket.kitDistributed ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                {ticket.kitDistributed ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Collected
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5" /> Pending
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Download Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleDownloadImage}
          disabled={downloading}
          className="flex-1 flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white py-3 rounded-xl border border-zinc-700 text-sm font-medium transition disabled:opacity-50"
        >
          <Download className="w-4 h-4" /> Download Image
        </button>
        <button
          onClick={handleDownloadPdf}
          disabled={downloading}
          className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl text-sm font-medium transition disabled:opacity-50"
        >
          <Download className="w-4 h-4" /> Download PDF
        </button>
      </div>
    </div>
  );
}