
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  QrCode,
  FileSpreadsheet,
  RefreshCw,
  Ticket,
  Users,
  IndianRupee,
  PackageCheck,
  Search,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Menu,
} from "lucide-react";

interface Stats {
  totalPaidTickets: number;
  totalPendingTickets: number;
  totalEntriesMarked: number;
  totalKitsDistributed: number;
  totalRevenue: number;
}

interface Attendee {
  ticketId: string;
  tier: string;
  amount: number;
  paymentStatus: string;
  entryCount: number;
  kitDistributed: boolean;
  attendeeSnapshot: {
    name: string;
    email: string;
    phone: string;
    college: string;
  };
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = async (q = search) => {
    setLoading(true);

    try {
      const [sRes, aRes] = await Promise.all([
        fetch("/api/admin/stats", { cache: "no-store" }),
        fetch(`/api/admin/attendees?search=${encodeURIComponent(q)}`, {
          cache: "no-store",
        }),
      ]);

      if (!sRes.ok || !aRes.ok) {
        const sErr = !sRes.ok ? await sRes.text() : null;
        const aErr = !aRes.ok ? await aRes.text() : null;
        console.error("ADMIN_API_ERROR:", {
          statsStatus: sRes.status,
          statsError: sErr,
          attendeesStatus: aRes.status,
          attendeesError: aErr,
        });
        throw new Error(
          `Failed to load dashboard data (stats: ${sRes.status}, attendees: ${aRes.status})`
        );
      }

      const [sData, aData] = await Promise.all([
        sRes.json(),
        aRes.json(),
      ]);

      setStats(sData);
      setAttendees(aData.attendees || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData("");
  }, []);

  const cards = [
    {
      title: "Paid Tickets",
      value: stats?.totalPaidTickets ?? "—",
      icon: Ticket,
      color: "text-red-400",
      bg: "bg-red-500/10",
      border: "border-red-500/20",
      subtitle: "Confirmed bookings",
    },
    {
      title: "Entries Marked",
      value: stats?.totalEntriesMarked ?? "—",
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
      subtitle: "Total check-ins",
    },
    {
      title: "Kits Distributed",
      value: stats?.totalKitsDistributed ?? "—",
      icon: PackageCheck,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      subtitle: "Successfully distributed",
    },
    {
      title: "Total Revenue",
      value: `₹${(stats?.totalRevenue ?? 0).toLocaleString("en-IN")}`,
      icon: IndianRupee,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      subtitle: "Collected payments",
    },
  ];

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-red-600/10 blur-[120px] rounded-full" />
        <div className="absolute top-1/2 -right-40 w-96 h-96 bg-red-600/5 blur-[120px] rounded-full" />
      </div>

      <div className="relative max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-9 space-y-8">

        {/* Header */}
        <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-red-600 flex items-center justify-center shadow-lg shadow-red-600/20 shrink-0">
              <span className="text-xl sm:text-2xl font-black">X</span>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold tracking-[0.3em] text-red-500 uppercase">
                  TEDxVSSUT
                </span>
                <span className="w-1 h-1 rounded-full bg-zinc-600" />
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider">
                  Administration
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Dashboard<span className="text-red-500">.</span>
              </h1>

              <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                Manage bookings, entries and event operations.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-3">

            <button
              onClick={() => loadData()}
              disabled={loading}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-sm font-medium transition disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>

            <Link
              href="/admin/scan"
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-600 hover:bg-red-500 shadow-lg shadow-red-600/20 text-sm font-bold transition"
            >
              <QrCode className="w-4 h-4" />
              QR Scanner
            </Link>

            <a
              href="/api/admin/export"
              className="col-span-2 sm:col-span-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-sm font-bold transition"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Export Excel
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

          </div>
        </header>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-red-600/40 via-white/10 to-transparent" />

        {/* Overview */}
        <section className="space-y-5">

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-500">
                Overview
              </p>
              <h2 className="text-lg sm:text-xl font-bold mt-1">
                Event Statistics
              </h2>
            </div>

            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <span className="relative flex w-2 h-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-50" />
                <span className="relative inline-flex rounded-full w-2 h-2 bg-emerald-400" />
              </span>
              Dashboard
            </div>
          </div>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">

            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className={`group relative overflow-hidden rounded-2xl border ${card.border} bg-[#111111] p-4 sm:p-6 hover:-translate-y-1 transition-all duration-300`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="text-[11px] sm:text-sm text-zinc-400 font-medium">
                        {card.title}
                      </p>

                      <h3 className="text-xl sm:text-3xl font-black tracking-tight mt-3 break-all">
                        {card.value}
                      </h3>
                    </div>

                    <div className={`p-2 sm:p-3 rounded-xl ${card.bg} shrink-0`}>
                      <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${card.color}`} />
                    </div>
                  </div>

                  <p className="text-[10px] sm:text-xs text-zinc-500 mt-4">
                    {card.subtitle}
                  </p>

                  <div className={`absolute bottom-0 left-0 w-full h-[2px] ${card.bg}`} />
                </div>
              );
            })}

          </div>
        </section>

        {/* Pending Payments */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">

          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] p-4 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-amber-500/10">
              <Clock3 className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-xs text-zinc-400">Pending Payments</p>
              <p className="text-xl font-bold mt-1">
                {stats?.totalPendingTickets ?? "—"}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-500/10">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-zinc-400">Successfully Paid</p>
              <p className="text-xl font-bold mt-1">
                {stats?.totalPaidTickets ?? "—"}
              </p>
            </div>
          </div>

        </section>

        {/* Attendee Management */}
        <section className="space-y-5">

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-500">
                Management
              </p>
              <h2 className="text-lg sm:text-xl font-bold mt-1">
                Attendee Records
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                Search and monitor registered attendees.
              </p>
            </div>

            <span className="text-xs text-zinc-400 bg-white/5 border border-white/10 rounded-lg px-3 py-2 w-fit">
              {attendees.length} records
            </span>
          </div>

          {/* Search */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadData(search);
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />

              <input
                type="text"
                placeholder="Search name, email, phone or ticket ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#111111] border border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-sm outline-none focus:border-red-500/60 focus:ring-2 focus:ring-red-500/10 transition placeholder:text-zinc-600"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-7 py-3 rounded-xl bg-white text-black hover:bg-zinc-200 font-bold text-sm transition disabled:opacity-50"
            >
              Search Attendees
            </button>
          </form>

          {/* Table */}
          <div className="rounded-2xl border border-white/10 bg-[#101010] overflow-hidden">

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-sm text-left">

                <thead>
                  <tr className="bg-white/[0.03] border-b border-white/10 text-[10px] uppercase tracking-wider text-zinc-500">
                    <th className="px-5 py-4 font-bold">Ticket ID</th>
                    <th className="px-5 py-4 font-bold">Attendee</th>
                    <th className="px-5 py-4 font-bold">Email</th>
                    <th className="px-5 py-4 font-bold">Tier</th>
                    <th className="px-5 py-4 font-bold">Payment</th>
                    <th className="px-5 py-4 font-bold">Entry</th>
                    <th className="px-5 py-4 font-bold">Kit Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/[0.06]">

                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center text-zinc-500">
                        <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-3" />
                        Loading attendee records...
                      </td>
                    </tr>
                  ) : attendees.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center">
                        <Users className="w-8 h-8 mx-auto mb-3 text-zinc-700" />
                        <p className="text-zinc-400 font-medium">No bookings found</p>
                        <p className="text-xs text-zinc-600 mt-1">
                          Try searching with another keyword.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    attendees.map((a) => (
                      <tr
                        key={a.ticketId}
                        className="hover:bg-white/[0.025] transition-colors"
                      >
                        <td className="px-5 py-4">
                          <span className="font-mono text-xs text-red-400 font-bold">
                            {a.ticketId}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-semibold text-white">
                            {a.attendeeSnapshot.name}
                          </p>
                          <p className="text-[11px] text-zinc-500 mt-1">
                            {a.attendeeSnapshot.phone}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-zinc-400 text-xs">
                          {a.attendeeSnapshot.email}
                        </td>

                        <td className="px-5 py-4">
                          <span className="font-semibold">
                            ₹{Number(a.tier).toLocaleString("en-IN")}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                              a.paymentStatus === "paid"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {a.paymentStatus}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-blue-400 font-bold">
                            {a.entryCount}x
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          {a.kitDistributed ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-400 text-xs font-semibold">
                              <CheckCircle2 className="w-4 h-4" />
                              Distributed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-zinc-500 text-xs">
                              <Clock3 className="w-4 h-4" />
                              Pending
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}

                </tbody>
              </table>
            </div>

            <div className="px-5 py-4 border-t border-white/[0.06] flex flex-col sm:flex-row justify-between gap-2 text-[11px] text-zinc-500">
              <span>TEDxVSSUT · Admin Management</span>
              <span>Showing {attendees.length} attendee records</span>
            </div>

          </div>
        </section>

        {/* Footer */}
        <footer className="pt-5 pb-3 border-t border-white/[0.06] flex flex-col sm:flex-row justify-between gap-2 text-[10px] text-zinc-600 uppercase tracking-wider">
          <span>TEDxVSSUT Administration Portal</span>
          <span>Built for event operations</span>
        </footer>

      </div>
    </main>
  );
}
