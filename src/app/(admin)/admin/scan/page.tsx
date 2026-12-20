"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Html5QrcodeScanner } from "html5-qrcode";
import { ArrowLeft, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

interface ScanTicket {
  ticketId: string;
  tier?: string;
  paymentStatus: string;
  entryCount?: number;
  kitDistributed?: boolean;
  attendeeSnapshot?: {
    name: string;
    email: string;
    phone: string;
    college: string;
  };
}

export default function AdminScanPage() {
  const [manualId, setManualId] = useState("");
  const [activeToken, setActiveToken] = useState<string | null>(null);
  const [resultStatus, setResultStatus] = useState<string | null>(null);
  const [resultMessage, setResultMessage] = useState("");
  const [ticket, setTicket] = useState<ScanTicket | null>(null);
  const [loading, setLoading] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  const performScan = async (
    action: "lookup" | "entry" | "kit",
    payload: { qrToken?: string; ticketId?: string }
  ) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...payload }),
      });
      const data = await res.json();
      setResultStatus(data.status || (res.ok ? "success" : "invalid"));
      setResultMessage(data.message || data.error || "Done");
      if (data.ticket) setTicket(data.ticket);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 240, height: 240 } },
      false
    );

    scanner.render(
      (decodedText) => {
        setActiveToken(decodedText);
        setManualId("");
        performScan("lookup", { qrToken: decodedText });
      },
      () => {
        // Ignore continuous frame read misses
      }
    );

    scannerRef.current = scanner;

    return () => {
      scanner.clear().catch(() => {});
    };
  }, []);

  const handleManualLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualId.trim()) return;
    setActiveToken(null);
    performScan("lookup", { ticketId: manualId.trim() });
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/admin"
          className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <h1 className="text-lg font-bold text-red-600">Ticket Scanner</h1>
      </div>

      {/* Camera QR Scanner */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 overflow-hidden">
        <div id="qr-reader" className="w-full" />
      </div>

      {/* Manual Ticket ID Search */}
      <form onSubmit={handleManualLookup} className="flex gap-2">
        <input
          type="text"
          placeholder="Or enter Ticket ID (e.g. TEDX27-A1B2C3)"
          value={manualId}
          onChange={(e) => setManualId(e.target.value)}
          className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm outline-none focus:border-red-600 font-mono uppercase"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-sm font-semibold"
        >
          Lookup
        </button>
      </form>

      {/* Result Banner */}
      {resultStatus && (
        <div
          className={`p-4 rounded-xl border flex items-start gap-3 ${
            resultStatus === "success" || resultStatus === "valid"
              ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
              : resultStatus === "duplicate_kit"
              ? "bg-amber-500/10 border-amber-500/40 text-amber-400"
              : "bg-red-500/10 border-red-500/40 text-red-400"
          }`}
        >
          {resultStatus === "success" || resultStatus === "valid" ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          ) : resultStatus === "duplicate_kit" ? (
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
          )}
          <div>
            <p className="font-bold text-sm">{resultMessage}</p>
            {ticket && (
              <p className="text-xs opacity-80 mt-0.5">
                {ticket.ticketId} • {ticket.attendeeSnapshot?.name}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Attendee Action Card */}
      {ticket && ticket.paymentStatus === "paid" && (
        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-lg font-bold">{ticket.attendeeSnapshot?.name}</p>
              <p className="text-xs text-zinc-400">{ticket.attendeeSnapshot?.email}</p>
              <p className="text-xs text-zinc-500">
                {ticket.attendeeSnapshot?.phone} • {ticket.attendeeSnapshot?.college}
              </p>
            </div>
            <span className="font-mono text-sm font-bold text-red-500">
              {ticket.ticketId}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              disabled={loading}
              onClick={() =>
                performScan(
                  "entry",
                  activeToken ? { qrToken: activeToken } : { ticketId: ticket.ticketId }
                )
              }
              className="py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold text-sm transition disabled:opacity-50"
            >
              Mark Entry ({ticket.entryCount ?? 0}x)
            </button>
            <button
              disabled={loading}
              onClick={() =>
                performScan(
                  "kit",
                  activeToken ? { qrToken: activeToken } : { ticketId: ticket.ticketId }
                )
              }
              className={`py-3 rounded-xl font-bold text-sm transition disabled:opacity-50 ${
                ticket.kitDistributed
                  ? "bg-amber-600/30 border border-amber-500 text-amber-300"
                  : "bg-emerald-600 hover:bg-emerald-700 text-white"
              }`}
            >
              {ticket.kitDistributed ? "Kit Already Given" : "Distribute Kit"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}