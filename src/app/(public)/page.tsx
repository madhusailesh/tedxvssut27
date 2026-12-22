"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin, Sparkles, Ticket, Users } from "lucide-react";
import { EVENT_INFO } from "@/lib/constants";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

// Set your target event date here (YYYY-MM-DDTHH:mm:ss)
const TARGET_EVENT_DATE = new Date("2027-01-30T09:00:00+05:30").getTime();

function calculateTimeLeft(): TimeLeft {
  const diff = Math.max(0, TARGET_EVENT_DATE - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function HomePage() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const [cta, setCta] = useState<{ label: string; href: string }>({
    label: "Book Tickets",
    href: "/passes",
  });

  useEffect(() => {
    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function checkAuth() {
      try {
        const meRes = await fetch("/api/auth/me", { cache: "no-store" });
        if (!meRes.ok) return;
        const meData = await meRes.json();
        if (!meData?.authenticated) return;

        if (meData.user?.role === "admin") {
          setCta({ label: "Admin Dashboard", href: "/admin" });
          return;
        }

        const tRes = await fetch("/api/tickets/my-ticket", { cache: "no-store" });
        if (tRes.ok) {
          const tData = await tRes.json();
          if (tData?.hasPaidTicket || tData?.ticket) {
            setCta({ label: "View My Digital Pass", href: "/dashboard" });
          } else {
            setCta({ label: "Book Tickets", href: "/book" });
          }
        }
      } catch {
        // Fallback to default CTA
      }
    }
    checkAuth();
  }, []);

  const countdownItems = [
    { label: "Days", value: timeLeft?.days ?? "--" },
    { label: "Hours", value: timeLeft?.hours ?? "--" },
    { label: "Minutes", value: timeLeft?.minutes ?? "--" },
    { label: "Seconds", value: timeLeft?.seconds ?? "--" },
  ];

  return (
    <main className="min-h-screen bg-black text-white">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-zinc-900">
        {/* Subtle Red Glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[420px] rounded-full bg-red-600/20 blur-[120px]"
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-900/90 border border-zinc-800 text-xs font-semibold uppercase tracking-[0.2em] text-red-400 mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Independently Organized TED Event
          </div>

          <h1 className="text-5xl sm:text-7xl font-black tracking-tight leading-[1.05]">
            Dialects of <span className="text-red-600">Discovery</span>
          </h1>

          <p className="mt-6 max-w-2xl mx-auto text-base sm:text-lg text-zinc-400 leading-relaxed">
            One stage. Different perspectives. Infinite possibilities. Join
            speakers, innovators, and thinkers at Veer Surendra Sai University
            of Technology, Burla for a day of ideas worth spreading.
          </p>

          {/* Meta Info */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm text-zinc-300">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-950 border border-zinc-800">
              <Calendar className="w-4 h-4 text-red-500" />
              <span>{EVENT_INFO.date}</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-950 border border-zinc-800">
              <MapPin className="w-4 h-4 text-red-500" />
              <span>{EVENT_INFO.venue}</span>
            </div>
          </div>

          {/* CTAs */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href={cta.href}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm sm:text-base transition"
            >
              <Ticket className="w-4 h-4" />
              {cta.label}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-600 text-zinc-200 font-semibold text-sm sm:text-base transition"
            >
              Explore Theme
            </Link>
          </div>

          {/* COUNTDOWN */}
          <div className="mt-14 max-w-xl mx-auto grid grid-cols-4 gap-3 sm:gap-4">
            {countdownItems.map((item) => (
              <div
                key={item.label}
                className="bg-zinc-950 border border-zinc-800 rounded-2xl py-4 px-2"
              >
                <div className="text-2xl sm:text-4xl font-black text-white tabular-nums">
                  {typeof item.value === "number"
                    ? String(item.value).padStart(2, "0")
                    : item.value}
                </div>
                <div className="mt-1 text-[10px] sm:text-xs uppercase tracking-widest text-zinc-500">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HIGHLIGHTS SECTION */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/15 text-red-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold">Curated Talks</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Thought-provoking stories spanning technology, art, science, and
              human resilience delivered live on stage.
            </p>
          </div>

          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/15 text-red-500 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold">Vibrant Community</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Connect with students, creators, alumni, and industry leaders
              during networking breaks and interactive zones.
            </p>
          </div>

          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/15 text-red-500 flex items-center justify-center">
              <Ticket className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold">Seamless Digital Pass</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Instant QR pass confirmation via email and dashboard for fast
              check-in and delegate kit collection.
            </p>
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="bg-gradient-to-r from-zinc-950 via-red-950/30 to-zinc-950 border border-zinc-800 rounded-3xl p-8 sm:p-12 text-center space-y-5">
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
            Ready to be part of the conversation?
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto">
            Seats are limited. Grab your official TEDxVSSUT pass today and
            receive your digital QR ticket immediately.
          </p>
          <div className="pt-2">
            <Link
              href={cta.href}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm sm:text-base transition"
            >
              {cta.label}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}