"use client";

import Link from "next/link";
import {
  Calendar,
  Clock,
  MapPin,
  Navigation,
  Train,
  Bus,
  Building2,
  CheckCircle2,
  Ticket,
  ArrowRight,
} from "lucide-react";
import { EVENT_INFO } from "@/lib/constants";

const MAPS_EMBED_URL =
  "https://www.google.com/maps?q=E-Learning+Center+VSSUT,+Burla,+Odisha+768020&output=embed";

const MAPS_DIRECTIONS_URL = "https://maps.app.goo.gl/prhktMsK7upXDaZ28";

export default function VenuePage() {
  const travelOptions = [
    {
      icon: Train,
      title: "By Train",
      subtitle: "Sambalpur Junction (~7 km)",
      description:
        "Take a direct auto-rickshaw or cab from Sambalpur Junction railway station (Khetrajpur) toward Burla. The ride typically takes 15–20 minutes depending on traffic.",
    },
    {
      icon: Bus,
      title: "By Road / Bus",
      subtitle: "Burla Town / NH-53",
      description:
        "Regular buses and shared autos connect Sambalpur and Burla throughout the day. Drop off at the VSSUT Main Gate / Burla Chowk.",
    },
    {
      icon: Building2,
      title: "Inside Campus",
      subtitle: "E-Learning Center VSSUT",
      description:
        "Follow the TEDxVSSUT direction signboards from the main entrance straight to the E-Learning Center. Volunteers will be stationed at the gate and registration desk to guide you.",
    },
  ];

  const guidelines = [
    "Carry your digital QR pass on your phone (from your Dashboard or confirmation email).",
    "Bring a valid college ID card or government-issued photo ID for verification.",
    "Arrive at least 30 minutes before the opening session for smooth check-in and kit collection.",
    "Parking is available inside the designated campus zone near the main entry.",
  ];

  return (
    <main className="min-h-screen bg-black text-white">
      {/* HERO HEADER */}
      <section className="relative overflow-hidden border-b border-zinc-900">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[320px] sm:w-[560px] lg:w-[720px] h-[260px] sm:h-[360px] rounded-full bg-red-600/15 blur-[100px] sm:blur-[120px]"
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-12 sm:pt-20 sm:pb-16 text-center">
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.25em] text-red-500 mb-3">
            Location & Logistics
          </p>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight">
            The <span className="text-red-600">Venue</span>
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base lg:text-lg text-zinc-400 leading-relaxed">
            Join us at the E-Learning Center, VSSUT Burla for a full day of
            ideas, stories, and conversations. Here is everything you need to
            reach smoothly.
          </p>
        </div>
      </section>

      {/* MAP & VENUE DETAILS (SPLIT RESPONSIVE SECTION) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Interactive Map (Left on Desktop, Top on Mobile/Tab) */}
          <div className="lg:col-span-7 bg-zinc-950 border border-zinc-800 rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col">
            <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:flex-1 lg:min-h-[380px]">
              <iframe
                title="E-Learning Center VSSUT Map"
                src={MAPS_EMBED_URL}
                className="w-full h-full border-0 grayscale-[20%] contrast-[1.05] invert-[92%] hue-rotate-180"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Venue Info Card (Right on Desktop, Bottom on Mobile/Tab) */}
          <div className="lg:col-span-5 bg-zinc-950 border border-zinc-800 rounded-2xl sm:rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-red-600/15 border border-red-600/30 text-[10px] font-bold uppercase tracking-widest text-red-400 mb-3">
                  Official Venue
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                  E-Learning Center VSSUT
                </h2>
                <p className="mt-1.5 text-sm text-zinc-400">
                  Veer Surendra Sai University of Technology
                </p>
              </div>

              <div className="space-y-3.5 pt-2 border-t border-zinc-800/80">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      Address
                    </p>
                    <p className="text-sm text-zinc-200 mt-0.5">
                      FWW3+52W, Burla, Burla Town, Odisha 768020
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      Date
                    </p>
                    <p className="text-sm text-zinc-200 mt-0.5">
                      {EVENT_INFO.date}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      Reporting & Timings
                    </p>
                    <p className="text-sm text-zinc-200 mt-0.5">
                      {EVENT_INFO.time} (Gates open 30 mins prior)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 pt-2">
              <a
                href={MAPS_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm transition"
              >
                <Navigation className="w-4 h-4" />
                Get Directions
              </a>
              <Link
                href="/passes"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-semibold text-sm transition"
              >
                <Ticket className="w-4 h-4 text-red-500" />
                View Passes
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* GETTING THERE (1 col Mobile, 2 col Tab, 3 col Desktop) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className="mb-6 sm:mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-500 mb-1.5">
            Transit Guide
          </p>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            How to Reach
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {travelOptions.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-2xl p-5 sm:p-6 transition flex flex-col gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-red-600/15 text-red-500 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{item.title}</h3>
                  <p className="text-xs font-medium text-red-400 mt-0.5">
                    {item.subtitle}
                  </p>
                </div>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* EVENT DAY CHECKLIST */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-4 max-w-2xl">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-500 mb-1.5">
                  Before You Arrive
                </p>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                  Event Day Guidelines
                </h2>
              </div>

              <ul className="space-y-3">
                {guidelines.map((line) => (
                  <li
                    key={line}
                    className="flex items-start gap-2.5 text-sm text-zinc-300 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="shrink-0">
              <Link
                href="/book"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm transition"
              >
                Book Your Seat
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}