"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "tedxvssut_intro_seen";

export default function SplashIntro() {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    // Play only once per tab session so internal navigation stays instant
    try {
      if (sessionStorage.getItem(STORAGE_KEY)) return;
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }

    setVisible(true);

    const exitTimer = setTimeout(() => {
      setExiting(true);
    }, 1500);

    const removeTimer = setTimeout(() => {
      setVisible(false);
    }, 2200);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[9999] bg-black flex flex-col items-center justify-center px-6 transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        exiting
          ? "-translate-y-full opacity-95 pointer-events-none"
          : "translate-y-0 opacity-100"
      }`}
    >
      <style>{`
        @keyframes splashFadeUp {
          0% { opacity: 0; transform: translateY(18px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes splashLine {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
        @keyframes splashGlow {
          0%, 100% { opacity: 0.35; transform: scale(0.92); }
          50% { opacity: 0.8; transform: scale(1.08); }
        }
      `}</style>

      {/* Ambient Red Glow */}
      <div
        className="pointer-events-none absolute w-[260px] sm:w-[420px] h-[260px] sm:h-[420px] rounded-full bg-red-600/20 blur-[100px]"
        style={{ animation: "splashGlow 2s ease-in-out infinite" }}
      />

      {/* Brand Wordmark */}
      <div
        className="relative z-10 text-center"
        style={{ animation: "splashFadeUp 0.65s ease-out forwards" }}
      >
        <div className="text-4xl sm:text-6xl font-black tracking-tight text-white">
          TED<span className="text-red-600">x</span>VSSUT
        </div>

        {/* Expanding Red Line */}
        <div className="mx-auto mt-4 h-[2px] w-44 sm:w-56 bg-zinc-900 overflow-hidden rounded-full">
          <div
            className="h-full w-full bg-gradient-to-r from-red-700 via-red-500 to-red-700 origin-left"
            style={{ animation: "splashLine 1.25s cubic-bezier(0.22,1,0.36,1) forwards" }}
          />
        </div>

        <p className="mt-4 text-[10px] sm:text-xs font-bold uppercase tracking-[0.32em] text-zinc-400">
          Dialects of Discovery
        </p>
      </div>
    </div>
  );
}