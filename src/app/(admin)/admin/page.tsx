"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { QrCode, FileSpreadsheet, RefreshCw } from "lucide-react";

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
        fetch("/api/admin/stats"),
        fetch(`/api/admin/attendees?search=${encodeURIComponent(q)}`),
      ]);
      const sData = await sRes.json();
      const aData = await aRes.json();
      setStats(sData);
      setAttendees(aData.attendees || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData("");
  }, []);

  return (
    <div className="min-h-screen bg-black text-white p-4 sm:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-red-600">TEDxVSSUT Admin Dashboard</h1>
          <p className="text-xs text-zinc-400">Live bookings, entries, and kit tracking</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => loadData()}
            className="flex items-center gap-1.5 px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-sm hover:bg-zinc-800"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <Link
            href="/admin/scan"
            className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-semibold"
          >
            <QrCode className="w-4 h-4" /> Open QR Scanner
          </Link>
          <a
            href="/api/admin/export"
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-sm font-semibold"
          >
            <FileSpreadsheet className="w-4 h-4" /> Export Excel
          </a>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl">
          <p className="text-xs text-zinc-400">Paid Tickets</p>
          <p className="text-3xl font-black mt-1">{stats?.totalPaidTickets ?? "—"}</p>
        </div>
        <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl">
          <p className="text-xs text-zinc-400">Entries Marked</p>
          <p className="text-3xl font-black text-blue-400 mt-1">
            {stats?.totalEntriesMarked ?? "—"}
          </p>
        </div>
        <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl">
          <p className="text-xs text-zinc-400">Kits Distributed</p>
          <p className="text-3xl font-black text-emerald-400 mt-1">
            {stats?.totalKitsDistributed ?? "—"}
          </p>
        </div>
        <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl">
          <p className="text-xs text-zinc-400">Total Revenue</p>
          <p className="text-3xl font-black text-red-500 mt-1">
            ₹{stats?.totalRevenue ?? "0"}
          </p>
        </div>
      </div>

      {/* Search */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadData(search);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          placeholder="Search by Name, Email, Phone, or Ticket ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-red-600"
        />
        <button
          type="submit"
          className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm font-medium"
        >
          Search
        </button>
      </form>

      {/* Attendee Table */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-zinc-900 text-zinc-400 text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Ticket ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Tier</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Entry</th>
              <th className="px-4 py-3">Kit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                  Loading attendees...
                </td>
              </tr>
            ) : attendees.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                  No bookings found.
                </td>
              </tr>
            ) : (
              attendees.map((a) => (
                <tr key={a.ticketId} className="hover:bg-zinc-900/50">
                  <td className="px-4 py-3 font-mono text-red-400">{a.ticketId}</td>
                  <td className="px-4 py-3 font-medium">{a.attendeeSnapshot.name}</td>
                  <td className="px-4 py-3 text-zinc-400">{a.attendeeSnapshot.email}</td>
                  <td className="px-4 py-3">₹{a.tier}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        a.paymentStatus === "paid"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-amber-500/20 text-amber-400"
                      }`}
                    >
                      {a.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">{a.entryCount}x</td>
                  <td className="px-4 py-3">
                    {a.kitDistributed ? (
                      <span className="text-emerald-400 text-xs font-semibold">Yes</span>
                    ) : (
                      <span className="text-zinc-500 text-xs">No</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}