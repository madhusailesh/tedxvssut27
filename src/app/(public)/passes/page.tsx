"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Ticket } from "lucide-react";
import { TICKET_TIERS, TicketTierKey } from "@/lib/constants";

export default function PassesPage() {
  const [hasPaidTicket, setHasPaidTicket] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    async function loadState() {
      try {
        const meRes = await fetch("/api/auth/me", { cache: "no-store" });
        if (!meRes.ok) return;
        const meData = await meRes.json();
        if (!meData?.authenticated) return;

        setAuthenticated(true);
        if (meData.user?.role === "admin") {
          setIsAdmin(true);
          return;
        }

        const tRes = await fetch("/api/tickets/my-ticket", { cache: "no-store" });
        if (tRes.ok) {
          const tData = await tRes.json();
          setHasPaidTicket(Boolean(tData?.hasPaidTicket || tData?.ticket));
        }
      } catch {
        // Keep defaults
      }
    }
    loadState();
  }, []);

  const tierEntries = Object.entries(TICKET_TIERS) as [
    TicketTierKey,
    (typeof TICKET_TIERS)[TicketTierKey]
  ][];

  const getCta = (tierKey: TicketTierKey) => {
    if (isAdmin) {
      return { label: "Admin Dashboard", href: "/admin" };
    }
    if (hasPaidTicket) {
      return { label: "View My Pass", href: "/dashboard" };
    }
    if (!authenticated) {
      return { label: "Login to Book", href: "/login" };
    }
    return { label: "Book This Pass", href: `/book?tier=${tierKey}` };
  };

  return (
    <main className="min-h-screen bg-black text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-500 mb-3">
            Official Event Access
          </p>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight">
            Choose Your <span className="text-red-600">Pass</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-zinc-400 leading-relaxed">
            Every pass includes full-day auditorium access, a verified digital
            QR ticket delivered to your email, and an official TEDxVSSUT
            delegate kit.
          </p>
        </div>

        {/* Paid Ticket Banner */}
        {hasPaidTicket && (
          <div className="mb-10 bg-zinc-950 border border-red-600/40 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-600/15 text-red-500 flex items-center justify-center">
                <Ticket className="w-4 h-4" />
              </div>
              <p className="text-sm text-zinc-200">
                You already have a confirmed TEDxVSSUT pass on this account.
              </p>
            </div>
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-bold text-white transition"
            >
              View Digital Pass
            </Link>
          </div>
        )}

        {/* Tier Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {tierEntries.map(([key, tier], idx) => {
            const cta = getCta(key);
            const isFeatured = idx === tierEntries.length - 1;
            const features: string[] = Array.isArray(
              (tier as { features?: string[] }).features
            )
              ? (tier as { features?: string[] }).features!
              : [
                  "Full-day access to all TEDxVSSUT talks",
                  "Official digital pass with unique QR code",
                  "Delegate kit & event goodies",
                  "Networking & refreshment breaks",
                ];

            return (
              <div
                key={key}
                className={`relative flex flex-col justify-between rounded-3xl p-8 border transition ${
                  isFeatured
                    ? "bg-gradient-to-b from-red-950/25 via-zinc-950 to-zinc-950 border-red-600/60"
                    : "bg-zinc-950 border-zinc-800 hover:border-zinc-700"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <h2 className="text-2xl font-bold text-white">
                      {tier.name}
                    </h2>
                    {isFeatured && (
                      <span className="px-3 py-1 rounded-full bg-red-600/15 border border-red-600/40 text-[10px] font-bold uppercase tracking-wider text-red-400">
                        Popular
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-4xl font-black text-white">
                      ₹{Number(tier.price).toLocaleString("en-IN")}
                    </span>
                    <span className="text-sm text-zinc-500">/ pass</span>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm text-zinc-300"
                      >
                        <Check className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={cta.href}
                  className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-bold text-sm transition ${
                    isFeatured
                      ? "bg-red-600 hover:bg-red-500 text-white"
                      : "bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white"
                  }`}
                >
                  {cta.label}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Footer Note */}
        <div className="mt-12 flex items-center justify-center gap-2 text-xs text-zinc-500">
          <ShieldCheck className="w-4 h-4 text-zinc-400" />
          <span>
            Secure checkout powered by Razorpay • Instant email confirmation
            with QR pass
          </span>
        </div>
      </div>
    </main>
  );
}