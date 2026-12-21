"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogOut, Ticket, LayoutDashboard, QrCode } from "lucide-react";

interface UserInfo {
  name: string;
  email: string;
  role: "attendee" | "admin";
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [hasPaidTicket, setHasPaidTicket] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadAuthState() {
      try {
        const meRes = await fetch("/api/auth/me", { cache: "no-store" });
        if (!meRes.ok) {
          if (active) {
            setUser(null);
            setHasPaidTicket(false);
          }
          return;
        }

        const meData = await meRes.json();
        if (!meData?.user) {
          if (active) {
            setUser(null);
            setHasPaidTicket(false);
          }
          return;
        }

        if (active) setUser(meData.user);

        if (meData.user.role === "attendee") {
          const tRes = await fetch("/api/tickets/my-ticket", {
            cache: "no-store",
          });
          if (tRes.ok) {
            const tData = await tRes.json();
            if (active) setHasPaidTicket(Boolean(tData?.hasPaidTicket));
          }
        }
      } catch {
        if (active) {
          setUser(null);
          setHasPaidTicket(false);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAuthState();
    return () => {
      active = false;
    };
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setHasPaidTicket(false);
    setMobileOpen(false);
    router.push("/login");
    router.refresh();
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/passes", label: "Passes" },
    { href: "/crew", label: "Crew" },
    { href: "/sponsors", label: "Sponsors" },
    { href: "/venue", label: "Venue" },
  ];

  const renderCta = (isMobile = false) => {
    if (loading) {
      return (
        <div className="h-9 w-24 rounded-lg bg-zinc-800/70 animate-pulse" />
      );
    }

    if (!user) {
      return (
        <Link
          href="/login"
          onClick={() => setMobileOpen(false)}
          className={`${
            isMobile ? "w-full text-center" : ""
          } px-5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-bold transition`}
        >
          Login
        </Link>
      );
    }

    if (user.role === "admin") {
      return (
        <div className={`flex ${isMobile ? "flex-col w-full" : "items-center"} gap-2`}>
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-red-500 text-sm font-semibold transition"
          >
            <LayoutDashboard className="w-4 h-4 text-red-500" />
            Admin
          </Link>
          <Link
            href="/admin/scan"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-sm font-bold transition"
          >
            <QrCode className="w-4 h-4" />
            Scan
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 text-sm transition"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
            {isMobile && "Logout"}
          </button>
        </div>
      );
    }

    return (
      <div className={`flex ${isMobile ? "flex-col w-full" : "items-center"} gap-2`}>
        <Link
          href={hasPaidTicket ? "/dashboard" : "/book"}
          onClick={() => setMobileOpen(false)}
          className="flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-bold transition"
        >
          <Ticket className="w-4 h-4" />
          {hasPaidTicket ? "View Ticket" : "Book Tickets"}
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 text-sm transition"
          title="Logout"
        >
          <LogOut className="w-4 h-4" />
          {isMobile && "Logout"}
        </button>
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-50 bg-black/85 backdrop-blur-md border-b border-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="text-xl font-black tracking-tight text-white">
          TED<span className="text-red-600">x</span>VSSUT
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition ${
                  active ? "text-red-500" : "text-zinc-300 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Action */}
        <div className="hidden md:flex items-center">{renderCta(false)}</div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-900"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-zinc-950 border-t border-zinc-900 px-4 py-4 space-y-4">
          <nav className="flex flex-col space-y-2">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                    active
                      ? "bg-red-600/10 text-red-500"
                      : "text-zinc-300 hover:bg-zinc-900 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className="pt-2 border-t border-zinc-900">{renderCta(true)}</div>
        </div>
      )}
    </header>
  );
}