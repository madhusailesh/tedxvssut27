"use client";

import Link from "next/link";
import { ArrowLeft, Sparkles, Ticket } from "lucide-react";

interface ComingSoonBuildingProps {
  badge: string;
  title: string;
  highlight: string;
  subtitle: string;
  statusText?: string;
}

export default function ComingSoonBuilding({
  badge,
  title,
  highlight,
  subtitle,
  statusText = "Building in progress — revealing soon",
}: ComingSoonBuildingProps) {
  return (
    <main className="relative min-h-[calc(100svh-4rem)] w-full bg-black text-white overflow-hidden flex items-center justify-center px-4 sm:px-6 py-16">
      <style>{`
        @keyframes craneSwing {
          0%, 100% { transform: translateX(-18px); }
          50% { transform: translateX(18px); }
        }
        @keyframes cableBounce {
          0%, 100% { height: 26px; }
          50% { height: 42px; }
        }
        @keyframes floorRise {
          0%, 100% { opacity: 0.25; transform: scaleY(0.92); }
          50% { opacity: 1; transform: scaleY(1); }
        }
        @keyframes shimmerBar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(250%); }
        }
        @keyframes floatDot {
          0%, 100% { transform: translateY(0px); opacity: 0.4; }
          50% { transform: translateY(-10px); opacity: 1; }
        }
      `}</style>

      {/* Ambient Background Glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[560px] h-[320px] sm:h-[420px] rounded-full bg-red-600/15 blur-[110px]"
      />

      {/* Subtle Blueprint Grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />

      <div className="relative z-10 max-w-2xl w-full text-center flex flex-col items-center">
        {/* Animated Building / Crane Visual */}
        <div
          aria-hidden
          className="relative w-56 h-48 sm:w-64 sm:h-52 mb-8 flex flex-col items-center justify-end"
        >
          {/* Floating sparks */}
          <span
            className="absolute top-6 left-10 w-1.5 h-1.5 rounded-full bg-red-500"
            style={{ animation: "floatDot 2.8s ease-in-out infinite" }}
          />
          <span
            className="absolute top-12 right-12 w-1 h-1 rounded-full bg-zinc-400"
            style={{ animation: "floatDot 3.4s ease-in-out infinite 0.7s" }}
          />

          {/* Crane Mast & Jib */}
          <div className="absolute right-6 bottom-0 w-2 h-44 bg-zinc-800 border border-zinc-700 rounded-t-sm">
            {/* Horizontal Boom */}
            <div className="absolute top-2 right-0 w-36 sm:w-40 h-2 bg-zinc-800 border border-zinc-700 rounded-full flex items-center">
              {/* Moving Trolley + Block */}
              <div
                className="relative ml-10 flex flex-col items-center"
                style={{ animation: "craneSwing 3.6s ease-in-out infinite" }}
              >
                <div className="w-3 h-2 bg-red-600 rounded-xs" />
                <div
                  className="w-px bg-zinc-400"
                  style={{ animation: "cableBounce 3.6s ease-in-out infinite" }}
                />
                <div className="w-7 h-3 bg-red-600/90 border border-red-400 rounded-xs shadow-[0_0_14px_rgba(230,43,30,0.6)]" />
              </div>
            </div>
            {/* Beacon Light */}
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-red-500" />
          </div>

          {/* Rising Building Stack */}
          <div className="relative z-10 mr-12 flex flex-col items-center gap-1.5">
            {[0.4, 0.25, 0.1, 0].map((delay, i) => (
              <div
                key={i}
                className={`h-6 rounded-sm border flex items-center justify-around px-2 ${
                  i === 0
                    ? "w-24 bg-red-600/20 border-red-500/60"
                    : "w-28 bg-zinc-950 border-zinc-700"
                }`}
                style={{
                  animation: `floorRise 2.6s ease-in-out infinite ${delay}s`,
                  transformOrigin: "bottom",
                }}
              >
                <span className="w-2.5 h-2.5 rounded-[2px] bg-zinc-700/80" />
                <span className="w-2.5 h-2.5 rounded-[2px] bg-red-500/70" />
                <span className="w-2.5 h-2.5 rounded-[2px] bg-zinc-700/80" />
              </div>
            ))}
          </div>

          {/* Ground Base */}
          <div className="w-full h-1 rounded-full bg-gradient-to-r from-transparent via-zinc-600 to-transparent" />
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-950 border border-zinc-800 text-[11px] font-bold uppercase tracking-[0.22em] text-red-400 mb-5">
          <Sparkles className="w-3.5 h-3.5" />
          {badge}
        </div>

        {/* Heading */}
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.08]">
          {title} <span className="text-red-600">{highlight}</span>
        </h1>

        <p className="mt-4 text-sm sm:text-base text-zinc-400 max-w-md leading-relaxed">
          {subtitle}
        </p>

        {/* Animated Progress Bar */}
        <div className="mt-8 w-full max-w-xs space-y-2">
          <div className="relative h-1.5 w-full rounded-full bg-zinc-900 border border-zinc-800 overflow-hidden">
            <div
              className="absolute inset-y-0 w-1/3 rounded-full bg-gradient-to-r from-red-700 via-red-500 to-red-700"
              style={{ animation: "shimmerBar 2.2s ease-in-out infinite" }}
            />
          </div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">
            {statusText}
          </p>
        </div>

        {/* CTAs */}
        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-sm font-semibold text-zinc-200 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <Link
            href="/passes"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-sm font-bold text-white transition"
          >
            <Ticket className="w-4 h-4" />
            View Passes
          </Link>
        </div>
      </div>
    </main>
  );
}