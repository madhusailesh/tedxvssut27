"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DigitalPass from "@/components/attendee/DigitalPass";
import { TicketTierKey } from "@/lib/constants";

interface TicketData {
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
}

export default function AttendeeDashboardPage() {
  const router = useRouter();
  const [ticket, setTicket] = useState<TicketData | null>(null);
  const [latestStatus, setLatestStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/tickets/my-ticket", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([meData, ticketData]) => {
        if (!meData.authenticated) {
          router.push("/login");
          return;
        }
        setTicket(ticketData.ticket || null);
        setLatestStatus(ticketData.latestAttemptStatus || null);
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white py-10 px-4">
      <div className="max-w-4xl mx-auto">
        {ticket ? (
          <DigitalPass ticket={ticket} />
        ) : (
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-8 text-center space-y-4">
            <h2 className="text-xl font-bold">No Paid Ticket Found</h2>
            {latestStatus && (
              <p className="text-sm text-amber-400">
                Last booking attempt status:{" "}
                <span className="uppercase">{latestStatus}</span>
              </p>
            )}
            <p className="text-sm text-zinc-400">
              You haven&apos;t booked a TEDxVSSUT pass for this account yet.
            </p>
            <Link
              href="/book"
              className="inline-block bg-red-600 hover:bg-red-700 px-6 py-3 rounded-xl font-semibold text-sm transition"
            >
              Book Ticket Now
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}