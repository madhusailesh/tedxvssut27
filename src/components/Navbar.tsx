"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  LogOut,
  Ticket,
  LayoutDashboard,
  QrCode,
  User,
  ChevronDown,
} from "lucide-react";

interface UserInfo {
  name: string;
  email: string;
  role: "attendee" | "admin";
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [user, setUser] = useState<UserInfo | null>(null);
  const [hasPaidTicket, setHasPaidTicket] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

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
    setProfileOpen(false);
    return () => {
      active = false;
    };
  }, [pathname]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setHasPaidTicket(false);
    setProfileOpen(false);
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

  const renderDesktopAuth = () => {
    if (loading) {
      return (
        <div className="h-9 w-28 rounded-lg bg-zinc-800/70 animate-pulse" />
      );
    }

    if (!user) {
      return (
        <Link
          href="/login"
          className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-bold transition"
        >
          Login
        </Link>
      );
    }

    return (
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setProfileOpen((prev) => !prev)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-red-600/70 text-sm font-semibold text-white transition"
        >
          <span className="w-6 h-6 rounded-full bg-red-600/20 text-red-500 flex items-center justify-center">
            <User className="w-3.5 h-3.5" />
          </span>
          <span>My Profile</span>
          <ChevronDown
            className={`w-4 h-4 text-zinc-400 transition-transform ${
              profileOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {profileOpen && (
          <div className="absolute right-0 mt-2 w-64 rounded-xl bg-zinc-950 border border-zinc-800 shadow-2xl overflow-hidden z-50">
            {/* User Info Header */}
            <div className="px-4 py-3 border-b border-zinc-800/80 bg-zinc-900/40">
              <p className="text-sm font-bold text-white truncate">
                {user.name}
              </p>
              <p className="text-xs text-zinc-400 truncate mt-0.5">
                {user.email}
              </p>
            </div>

            {/* Links */}
            <div className="p-1.5 space-y-0.5">
              {user.role === "admin" ? (
                <>
                  <Link
                    href="/admin"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-200 hover:bg-zinc-900 hover:text-white transition"
                  >
                    <LayoutDashboard className="w-4 h-4 text-red-500" />
                    Admin Dashboard
                  </Link>
                  <Link
                    href="/admin/scan"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-200 hover:bg-zinc-900 hover:text-white transition"
                  >
                    <QrCode className="w-4 h-4 text-red-500" />
                    QR Scanner
                  </Link>
                </>
              ) : (
                <Link
                  href={hasPaidTicket ? "/dashboard" : "/book"}
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-200 hover:bg-zinc-900 hover:text-white transition"
                >
                  <Ticket className="w-4 h-4 text-red-500" />
                  {hasPaidTicket ? "My Digital Pass" : "Book Tickets"}
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition text-left"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        )}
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

        {/* Desktop Profile / Login */}
        <div className="hidden md:flex items-center">{renderDesktopAuth()}</div>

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

          <div className="pt-3 border-t border-zinc-900 space-y-2">
            {!user ? (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-bold transition"
              >
                Login
              </Link>
            ) : (
              <>
                <div className="px-3 py-2 rounded-lg bg-zinc-900/60 border border-zinc-800">
                  <p className="text-xs text-red-500 font-semibold uppercase tracking-wider">
                    My Profile
                  </p>
                  <p className="text-sm font-bold text-white mt-0.5 truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-zinc-400 truncate">{user.email}</p>
                </div>

                {user.role === "admin" ? (
                  <>
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-zinc-900 text-sm text-white"
                    >
                      <LayoutDashboard className="w-4 h-4 text-red-500" />
                      Admin Dashboard
                    </Link>
                    <Link
                      href="/admin/scan"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-red-600 text-sm font-bold text-white"
                    >
                      <QrCode className="w-4 h-4" />
                      QR Scanner
                    </Link>
                  </>
                ) : (
                  <Link
                    href={hasPaidTicket ? "/dashboard" : "/book"}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-red-600 text-sm font-bold text-white"
                  >
                    <Ticket className="w-4 h-4" />
                    {hasPaidTicket ? "My Digital Pass" : "Book Tickets"}
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-zinc-800 text-sm text-red-400 hover:bg-red-500/10 transition"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}