
"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { toPng } from "html-to-image";
import jsPDF from "jspdf";
import {
  Download,
  CheckCircle2,
  Clock,
  Ticket,
  MapPin,
  CalendarDays,
  ShieldCheck,
  ArrowDownToLine,
  Sparkles,
  ScanLine,
} from "lucide-react";

import {
  EVENT_INFO,
  TICKET_TIERS,
  TicketTierKey,
} from "@/lib/constants";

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
  const [downloadType, setDownloadType] = useState<"image" | "pdf" | null>(
    null
  );

  const tierInfo = TICKET_TIERS[ticket.tier];

  const isPaid = ticket.paymentStatus?.toLowerCase() === "paid";

  useEffect(() => {
    let active = true;

    setQrDataUrl("");

    QRCode.toDataURL(ticket.qrToken, {
      width: 400,
      margin: 2,
      errorCorrectionLevel: "H",
      color: {
        dark: "#090909",
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(console.error);

    return () => {
      active = false;
    };
  }, [ticket.qrToken]);

  const generateImage = async () => {
    if (!passRef.current || !qrDataUrl) {
      throw new Error("Ticket is not ready for download.");
    }

    return await toPng(passRef.current, {
      cacheBust: true,
      pixelRatio: 3,
      backgroundColor: "#090909",
    });
  };

  const handleDownloadImage = async () => {
    if (downloading) return;

    setDownloading(true);
    setDownloadType("image");

    try {
      const dataUrl = await generateImage();

      const link = document.createElement("a");
      link.download = `${ticket.ticketId}-TEDxVSSUT.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error("IMAGE_DOWNLOAD_ERROR:", error);
    } finally {
      setDownloading(false);
      setDownloadType(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (downloading) return;

    setDownloading(true);
    setDownloadType("pdf");

    try {
      const dataUrl = await generateImage();

      const pdf = new jsPDF("p", "mm", "a4");

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const margin = 12;
      const maxWidth = pageWidth - margin * 2;
      const maxHeight = pageHeight - margin * 2;

      const img = new Image();
      img.src = dataUrl;

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Unable to load ticket image."));
      });

      const ratio = img.width / img.height;

      let width = maxWidth;
      let height = width / ratio;

      if (height > maxHeight) {
        height = maxHeight;
        width = height * ratio;
      }

      const x = (pageWidth - width) / 2;
      const y = (pageHeight - height) / 2;

      pdf.addImage(dataUrl, "PNG", x, y, width, height);
      pdf.save(`${ticket.ticketId}-TEDxVSSUT.pdf`);
    } catch (error) {
      console.error("PDF_DOWNLOAD_ERROR:", error);
    } finally {
      setDownloading(false);
      setDownloadType(null);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-6">

      {/* Section Heading */}
      <div className="flex items-center justify-between px-1">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-red-500">
              Your Exclusive Access
            </span>
          </div>

          <h2 className="text-2xl font-black tracking-tight text-white">
            Digital Pass<span className="text-red-600">.</span>
          </h2>

          <p className="text-xs text-zinc-500 mt-1">
            Your ticket to Dialects
            of Discovery.
          </p>
        </div>

        <div className="w-11 h-11 rounded-xl bg-red-600/10 border border-red-600/20 flex items-center justify-center">
          <Ticket className="w-5 h-5 text-red-500" />
        </div>
      </div>

      {/* MAIN TICKET */}
      <div
        ref={passRef}
        className="relative overflow-hidden rounded-2xl bg-[#090909] border border-white/10 shadow-2xl"
        style={{ colorScheme: "dark" }}
      >

        {/* Decorative Background */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-red-600/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="absolute bottom-20 -left-24 w-56 h-56 bg-red-900/10 blur-[90px] rounded-full pointer-events-none" />

        {/* TOP HEADER */}
        <div className="relative px-6 sm:px-8 pt-7 pb-6">

          <div className="flex items-start justify-between gap-3">

            <div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tighter text-white">
                TED<span className="text-red-600">x</span>VSSUT
              </h1>

              <p className="text-[9px] sm:text-[10px] tracking-[0.35em] text-zinc-500 uppercase mt-1">
                Dialects
                of Discovery
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">

              <span className="flex items-center gap-1.5 text-[9px] uppercase tracking-widest text-red-400 font-bold bg-red-600/10 border border-red-600/20 px-3 py-1.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                Official Pass
              </span>

              <span className="text-[9px] tracking-widest uppercase text-zinc-600">
                EST. TEDx EVENT
              </span>

            </div>
          </div>

          <div className="mt-9">
            <p className="text-[10px] text-red-500 font-bold tracking-[0.3em] uppercase mb-2">
              Your Invitation
            </p>

            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Ideas.
              <br />
              <span className="text-zinc-500">Inspire.</span>
              <br />
              <span className="text-red-600">Impact.</span>
            </h2>

            <p className="text-xs sm:text-sm text-zinc-500 mt-4 max-w-xs leading-relaxed">
              One stage. Different perspectives. Infinite possibilities.
              Be part of the conversation.
            </p>
          </div>

          {/* Tier */}
          <div className="mt-7 inline-flex items-center gap-3 border border-white/10 bg-white/[0.04] rounded-lg px-4 py-3">

            <div className="w-8 h-8 rounded-lg bg-red-600/15 flex items-center justify-center">
              <Ticket className="w-4 h-4 text-red-500" />
            </div>

            <div>
              <p className="text-[9px] text-zinc-500 uppercase tracking-widest">
                Admission Category
              </p>

              <p className="text-sm font-bold text-white mt-0.5">
                {tierInfo.name}
              </p>
            </div>

            <div className="ml-4 pl-4 border-l border-white/10">
              <p className="text-[9px] text-zinc-500 uppercase tracking-widest">
                Paid
              </p>

              <p className="text-sm font-black text-white mt-0.5">
                ₹{ticket.amount}
              </p>
            </div>

          </div>
        </div>

        {/* RED DIVIDER */}
        <div className="relative flex items-center px-0">
          <div className="absolute -left-3 w-6 h-6 rounded-full bg-[#111111] border border-white/10" />

          <div className="w-full border-t border-dashed border-red-600/40 mx-5" />

          <div className="absolute -right-3 w-6 h-6 rounded-full bg-[#111111] border border-white/10" />
        </div>

        {/* QR + ATTENDEE SECTION */}
        <div className="relative px-6 sm:px-8 py-7">

          <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-6 items-center">

            {/* QR CODE */}
            <div className="flex flex-col items-center">

              <div className="relative bg-white rounded-xl p-3 shadow-[0_0_30px_rgba(220,38,38,0.08)]">

                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Official TEDxVSSUT Ticket QR Code"
                    className="w-36 h-36 object-contain"
                  />
                ) : (
                  <div className="w-36 h-36 bg-zinc-200 animate-pulse rounded-lg" />
                )}

                <div className="absolute -bottom-2 -right-2 bg-red-600 rounded-lg p-2 border-4 border-[#090909]">
                  <ScanLine className="w-4 h-4 text-white" />
                </div>
              </div>

              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-500 mt-4">
                Scan For Entry
              </p>

            </div>

            {/* ATTENDEE INFO */}
            <div className="min-w-0">

              <p className="text-[9px] uppercase tracking-[0.25em] text-red-500 font-bold mb-2">
                Admitted Guest
              </p>

              <h3 className="text-xl sm:text-2xl font-black text-white leading-tight break-words">
                {ticket.attendeeSnapshot.name}
              </h3>

              <p className="text-xs text-zinc-500 mt-2 break-all">
                {ticket.attendeeSnapshot.email}
              </p>

              <p className="text-xs text-zinc-500 mt-1">
                {ticket.attendeeSnapshot.phone}
              </p>

              <div className="mt-4 pt-4 border-t border-white/10">

                <p className="text-[9px] uppercase tracking-widest text-zinc-600 mb-1">
                  Institution
                </p>

                <p className="text-xs font-semibold text-zinc-300 break-words">
                  {ticket.attendeeSnapshot.college}
                </p>

                {ticket.attendeeSnapshot.branch && (
                  <p className="text-[11px] text-zinc-500 mt-1">
                    {ticket.attendeeSnapshot.branch}
                  </p>
                )}

              </div>

            </div>

          </div>

          {/* TICKET ID */}
          <div className="mt-7 bg-white/[0.04] border border-white/[0.07] rounded-xl px-4 py-3">

            <div className="flex justify-between items-center gap-2">

              <div>
                <p className="text-[9px] text-zinc-500 uppercase tracking-[0.2em]">
                  Ticket Reference
                </p>

                <p className="font-mono text-sm sm:text-base text-white font-bold mt-1 break-all">
                  {ticket.ticketId}
                </p>
              </div>

              <ShieldCheck className="w-6 h-6 text-red-500 shrink-0" />

            </div>

          </div>

          {/* EVENT DETAILS */}
          <div className="mt-7">

            <p className="text-[9px] uppercase tracking-[0.25em] text-zinc-500 font-bold mb-4">
              Event Information
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

              <div className="bg-white/[0.04] border border-white/[0.07] rounded-xl p-3">

                <CalendarDays className="w-4 h-4 text-red-500 mb-3" />

                <p className="text-[9px] text-zinc-600 uppercase tracking-widest">
                  Date
                </p>

                <p className="text-xs font-semibold text-white mt-1">
                  {EVENT_INFO.date}
                </p>

              </div>

              <div className="bg-white/[0.04] border border-white/[0.07] rounded-xl p-3">

                <Clock className="w-4 h-4 text-red-500 mb-3" />

                <p className="text-[9px] text-zinc-600 uppercase tracking-widest">
                  Time
                </p>

                <p className="text-xs font-semibold text-white mt-1">
                  {EVENT_INFO.time}
                </p>

              </div>

              <div className="bg-white/[0.04] border border-white/[0.07] rounded-xl p-3">

                <MapPin className="w-4 h-4 text-red-500 mb-3" />

                <p className="text-[9px] text-zinc-600 uppercase tracking-widest">
                  Venue
                </p>

                <p className="text-xs font-semibold text-white mt-1 break-words">
                  {EVENT_INFO.venue}
                </p>

              </div>

            </div>

          </div>

          {/* LIVE STATUS */}
          <div className="mt-7">

            <p className="text-[9px] uppercase tracking-[0.25em] text-zinc-500 font-bold mb-4">
              Ticket Status
            </p>

            <div className="grid grid-cols-3 gap-2">

              {/* Payment */}
              <div className="bg-white/[0.04] border border-white/[0.07] rounded-xl p-3 text-center">

                <CheckCircle2 className={`w-4 h-4 mx-auto mb-2 ${isPaid ? "text-emerald-400" : "text-amber-400"}`} />

                <p className="text-[9px] uppercase tracking-wider text-zinc-500">
                  Payment
                </p>

                <p className={`text-[10px] sm:text-xs font-bold mt-1 ${isPaid ? "text-emerald-400" : "text-amber-400"}`}>
                  {isPaid ? "Paid" : ticket.paymentStatus}
                </p>

              </div>

              {/* Entry */}
              <div className="bg-white/[0.04] border border-white/[0.07] rounded-xl p-3 text-center">

                <ShieldCheck className="w-4 h-4 mx-auto mb-2 text-blue-400" />

                <p className="text-[9px] uppercase tracking-wider text-zinc-500">
                  Entries
                </p>

                <p className="text-[10px] sm:text-xs font-bold text-blue-400 mt-1">
                  {ticket.entryCount} Scan(s)
                </p>

              </div>

              {/* Kit */}
              <div className="bg-white/[0.04] border border-white/[0.07] rounded-xl p-3 text-center">

                {ticket.kitDistributed ? (
                  <CheckCircle2 className="w-4 h-4 mx-auto mb-2 text-emerald-400" />
                ) : (
                  <Clock className="w-4 h-4 mx-auto mb-2 text-amber-400" />
                )}

                <p className="text-[9px] uppercase tracking-wider text-zinc-500">
                  Kit
                </p>

                <p className={`text-[10px] sm:text-xs font-bold mt-1 ${ticket.kitDistributed ? "text-emerald-400" : "text-amber-400"}`}>
                  {ticket.kitDistributed ? "Collected" : "Pending"}
                </p>

              </div>

            </div>

          </div>

        </div>

        {/* FOOTER */}
        <div className="relative border-t border-white/10 bg-white/[0.02] px-6 sm:px-8 py-5">

          <div className="flex items-center justify-between gap-3">

            <div>
              <p className="text-[9px] text-zinc-600 uppercase tracking-[0.2em]">
                Be part of something bigger.
              </p>

              <p className="text-xs font-bold text-white mt-1">
                Dialects
                of Discovery.
              </p>
            </div>

            <div className="text-right">
              <p className="text-[10px] text-red-500 font-black tracking-widest">
                TEDxVSSUT
              </p>

              <p className="text-[8px] text-zinc-600 mt-1 uppercase tracking-widest">
                Official Digital Pass
              </p>
            </div>

          </div>

        </div>

      </div>

      {/* DOWNLOAD ACTIONS */}
      <div className="grid grid-cols-2 gap-3">

        <button
          onClick={handleDownloadImage}
          disabled={downloading || !qrDataUrl}
          className="
            group flex items-center justify-center gap-2
            bg-zinc-900 hover:bg-zinc-800
            border border-white/10 hover:border-white/20
            text-white py-3.5 rounded-xl
            text-xs sm:text-sm font-semibold
            transition-all duration-200
            disabled:opacity-40 disabled:cursor-not-allowed
          "
        >
          {downloading && downloadType === "image" ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
          )}

          {downloading && downloadType === "image"
            ? "Preparing..."
            : "Download PNG"}
        </button>

        <button
          onClick={handleDownloadPdf}
          disabled={downloading || !qrDataUrl}
          className="
            group flex items-center justify-center gap-2
            bg-red-600 hover:bg-red-700
            text-white py-3.5 rounded-xl
            text-xs sm:text-sm font-semibold
            transition-all duration-200
            shadow-lg shadow-red-600/10
            disabled:opacity-40 disabled:cursor-not-allowed
          "
        >
          {downloading && downloadType === "pdf" ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <ArrowDownToLine className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
          )}

          {downloading && downloadType === "pdf"
            ? "Preparing..."
            : "Download PDF"}
        </button>

      </div>

      {/* SECURITY NOTE */}
      <div className="flex items-start gap-2 px-2">

        <ShieldCheck className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />

        <p className="text-[10px] leading-relaxed text-zinc-500">
          Your ticket QR code is unique and linked to your registration.
          Do not share it with anyone. Present it at the designated
          entry and kit collection counters.
        </p>

      </div>

    </div>
  );
}
