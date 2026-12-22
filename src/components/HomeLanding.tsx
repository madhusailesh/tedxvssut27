"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { EVENT_INFO } from "@/lib/constants";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const TARGET_EVENT_DATE = new Date("2027-01-30T09:00:00+05:30").getTime();

function calculateTimeLeft(): TimeLeft {
  const diff = Math.max(0, TARGET_EVENT_DATE - Date.now());

  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function HomeLanding() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const [cta, setCta] = useState({
    label: "Book Your Pass",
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

        const ticketRes = await fetch("/api/tickets/my-ticket", {
          cache: "no-store",
        });

        if (ticketRes.ok) {
          const ticketData = await ticketRes.json();
          if (ticketData?.hasPaidTicket || ticketData?.ticket) {
            setCta({ label: "View My Pass", href: "/dashboard" });
          } else {
            setCta({ label: "Book Your Pass", href: "/book" });
          }
        }
      } catch {
        // Keep default CTA
      }
    }

    checkAuth();
  }, []);

  const countdownItems = [
    { label: "Days", value: timeLeft?.days },
    { label: "Hours", value: timeLeft?.hours },
    { label: "Minutes", value: timeLeft?.minutes },
    { label: "Seconds", value: timeLeft?.seconds },
  ];

  const features = [
    {
      icon: Sparkles,
      title: "Ideas Worth Sharing",
      description:
        "Discover inspiring perspectives, powerful stories, and ideas that challenge the way we think.",
    },
    {
      icon: Users,
      title: "Meet New Perspectives",
      description:
        "Connect with curious minds, students, creators, innovators, and people shaping tomorrow.",
    },
    {
      icon: Ticket,
      title: "Your Digital Pass",
      description:
        "Get your confirmed digital QR pass and enjoy a smooth event check-in experience.",
    },
  ];

  return (
    <div className="w-full bg-black text-white">
      {/* COUNTDOWN & EVENT DETAILS */}
      <section className="relative overflow-hidden border-b border-zinc-900">
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
        >
          <div className="absolute top-[-180px] left-1/2 -translate-x-1/2 w-[650px] h-[400px] rounded-full bg-red-600/[0.12] blur-[130px]" />
        </div>

        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28 text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-red-500">
            The Countdown Begins
          </p>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
            Ready to join the stage?
          </h2>

          {/* COUNTDOWN */}
          <div className="mt-10 grid grid-cols-4 gap-2 sm:gap-4 max-w-lg mx-auto">
            {countdownItems.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-zinc-800 bg-zinc-950/80 px-2 py-5 sm:py-6"
              >
                <div className="text-2xl sm:text-5xl font-bold tracking-tight tabular-nums">
                  {item.value === undefined
                    ? "--"
                    : String(item.value).padStart(2, "0")}
                </div>
                <div className="mt-2 text-[9px] sm:text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500">
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          {/* EVENT DETAILS */}
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-300">
              <CalendarDays className="w-4 h-4 text-red-500" />
              {EVENT_INFO.date}
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-300">
              <MapPin className="w-4 h-4 text-red-500" />
              {EVENT_INFO.venue}
            </div>
          </div>

          {/* BUTTONS */}
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
            <Link
              href={cta.href}
              className="group inline-flex items-center justify-center gap-3 rounded-xl bg-red-600 px-7 py-4 text-sm font-bold text-white transition-all duration-300 hover:bg-red-500 hover:-translate-y-0.5"
            >
              <Ticket className="w-4 h-4" />
              {cta.label}
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href="/venue"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-7 py-4 text-sm font-semibold text-white transition-all duration-300 hover:border-zinc-500 hover:bg-zinc-900"
            >
              Explore Venue
            </Link>
          </div>
        </div>
      </section>

      
    </div>
  );
}