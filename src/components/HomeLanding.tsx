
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

const TARGET_EVENT_DATE = new Date(
  "2027-01-30T09:00:00+05:30"
).getTime();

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
        const meRes = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        if (!meRes.ok) return;

        const meData = await meRes.json();

        if (!meData?.authenticated) return;

        if (meData.user?.role === "admin") {
          setCta({
            label: "Admin Dashboard",
            href: "/admin",
          });
          return;
        }

        const ticketRes = await fetch("/api/tickets/my-ticket", {
          cache: "no-store",
        });

        if (ticketRes.ok) {
          const ticketData = await ticketRes.json();

          if (ticketData?.hasPaidTicket || ticketData?.ticket) {
            setCta({
              label: "View My Pass",
              href: "/dashboard",
            });
          } else {
            setCta({
              label: "Book Your Pass",
              href: "/book",
            });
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
    <main className="min-h-screen bg-black text-white">

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-zinc-900">

        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-180px] left-1/2 -translate-x-1/2 w-[650px] h-[400px] rounded-full bg-red-600/[0.12] blur-[130px]" />
        </div>

        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-24 pb-20 sm:pt-32 sm:pb-28 text-center">

          <div className="inline-flex items-center gap-2 rounded-full border border-red-900/50 bg-red-950/30 px-4 py-2 text-xs font-semibold tracking-wider text-red-400 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
            TEDxVSSUT 2027
          </div>

          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-[-0.055em] leading-[1.05]">
            Dialects of
            <span className="block text-red-600 mt-2">
              Discovery.
            </span>
          </h1>

          <p className="mt-7 max-w-2xl mx-auto text-base sm:text-lg text-zinc-400 leading-8">
            One stage. Different perspectives. Infinite possibilities.
            Experience a day of inspiring ideas, meaningful conversations,
            and stories worth spreading.
          </p>

          {/* EVENT DETAILS */}
          <div className="mt-9 flex flex-wrap justify-center gap-3">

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
          <div className="mt-10 flex flex-col sm:flex-row justify-center gap-3">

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

          {/* COUNTDOWN */}
          <div className="mt-20">

            <p className="mb-6 text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500">
              The countdown begins
            </p>

            <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-lg mx-auto">

              {countdownItems.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-zinc-800 bg-zinc-950/80 px-2 py-5 sm:py-6"
                >
                  <div className="text-3xl sm:text-5xl font-bold tracking-tight tabular-nums">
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
          </div>

        </div>
      </section>

      {/* ABOUT / FEATURES */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-24">

        <div className="mb-12 max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-500 mb-4">
            What to expect
          </p>

          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            More than just a stage.
          </h2>

          <p className="mt-4 text-zinc-400 leading-7 text-sm sm:text-base">
            An experience built around ideas, conversations, and
            connections that stay with you long after the event.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-zinc-800 bg-zinc-950 p-7 transition-all duration-300 hover:border-red-900/70 hover:-translate-y-1"
              >
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-red-950/50 text-red-500">
                  <Icon className="w-5 h-5" />
                </div>

                <h3 className="text-lg font-bold">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-zinc-400">
                  {feature.description}
                </p>
              </div>
            );
          })}

        </div>
      </section>

      {/* FINAL CTA */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-24">

        <div className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 px-6 py-16 sm:px-12 text-center">

          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-40 bg-red-600/10 blur-[100px] pointer-events-none" />

          <div className="relative">

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-500 mb-5">
              Be part of it
            </p>

            <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
              Ideas change everything.
            </h2>

            <p className="mt-5 max-w-lg mx-auto text-sm sm:text-base leading-7 text-zinc-400">
              Be there for the conversations, the inspiration,
              and the ideas that deserve to be heard.
            </p>

            <Link
              href={cta.href}
              className="group mt-9 inline-flex items-center gap-3 rounded-xl bg-red-600 px-8 py-4 text-sm font-bold text-white transition hover:bg-red-500"
            >
              {cta.label}
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>

          </div>
        </div>
      </section>

    </main>
  );
}
