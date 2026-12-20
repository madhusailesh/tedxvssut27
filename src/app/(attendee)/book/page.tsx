"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { TICKET_TIERS, TicketTierKey } from "@/lib/constants";

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay: any;
  }
}

export default function BookTicketPage() {
  const router = useRouter();
  const [selectedTier, setSelectedTier] = useState<TicketTierKey>("499");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [details, setDetails] = useState({
    name: "",
    email: "",
    phone: "",
    college: "",
    branch: "",
  });

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (!data.authenticated) {
          router.push("/login");
          return;
        }
        if (data.hasPaidTicket) {
          router.push("/dashboard");
          return;
        }
        setDetails({
          name: data.user.name || "",
          email: data.user.email || "",
          phone: data.user.phone || "",
          college: data.user.college || "",
          branch: data.user.branch || "",
        });
      });
  }, [router]);

  const handlePay = async () => {
    setError("");
    setLoading(true);
    try {
      const orderRes = await fetch("/api/tickets/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier: selectedTier,
          phone: details.phone,
          college: details.college,
          branch: details.branch,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setError(orderData.error || "Could not start booking");
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "TEDxVSSUT",
        description: `${TICKET_TIERS[selectedTier].name} (${orderData.ticketId})`,
        order_id: orderData.orderId,
        prefill: orderData.prefill,
        theme: { color: "#e62b1e" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/tickets/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });

          if (verifyRes.ok) {
            router.push("/dashboard");
            router.refresh();
          } else {
            const vData = await verifyRes.json();
            setError(vData.error || "Payment verification failed");
          }
          setLoading(false);
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });

      rzp.open();
    } catch {
      setError("Failed to launch Razorpay Checkout");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white py-12 px-4">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />

      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-black">Book Your TEDxVSSUT Pass</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Strictly 1 ticket per account (for self only).
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/40 text-red-400 p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Tier Cards */}
        <div className="grid md:grid-cols-3 gap-4">
          {(Object.keys(TICKET_TIERS) as TicketTierKey[]).map((key) => {
            const tier = TICKET_TIERS[key];
            const active = selectedTier === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedTier(key)}
                className={`text-left p-5 rounded-2xl border transition ${
                  active
                    ? "bg-red-600/10 border-red-600"
                    : "bg-zinc-950 border-zinc-800 hover:border-zinc-700"
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold text-lg">{tier.name}</span>
                  <span className="text-xl font-black text-red-500">₹{tier.price}</span>
                </div>
                <p className="text-xs text-zinc-400 mt-1">{tier.description}</p>
                <ul className="mt-4 space-y-1.5 text-xs text-zinc-300">
                  {tier.perks.map((p) => (
                    <li key={p}>✓ {p}</li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>

        {/* Confirm Attendee Details */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold">Confirm Attendee Details</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={details.name}
              disabled
              className="bg-zinc-900/50 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-zinc-400"
            />
            <input
              type="email"
              value={details.email}
              disabled
              className="bg-zinc-900/50 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-zinc-400"
            />
            <input
              type="tel"
              placeholder="Phone Number"
              value={details.phone}
              onChange={(e) => setDetails({ ...details, phone: e.target.value })}
              className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-red-600"
            />
            <input
              type="text"
              placeholder="College"
              value={details.college}
              onChange={(e) => setDetails({ ...details, college: e.target.value })}
              className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-red-600"
            />
            <input
              type="text"
              placeholder="Branch"
              value={details.branch}
              onChange={(e) => setDetails({ ...details, branch: e.target.value })}
              className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-red-600 sm:col-span-2"
            />
          </div>

          <button
            onClick={handlePay}
            disabled={loading}
            className="w-full sm:w-auto px-8 py-3 bg-red-600 hover:bg-red-700 rounded-xl font-bold text-sm transition disabled:opacity-50"
          >
            {loading
              ? "Processing..."
              : `Pay ₹${TICKET_TIERS[selectedTier].price} with Razorpay`}
          </button>
        </div>
      </div>
    </div>
  );
}