"use client";

import Link from "next/link";
import { ArrowUpRight, Calendar, Mail, MapPin, Phone } from "lucide-react";
import { EVENT_INFO } from "@/lib/constants";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function TedIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <text
        x="32"
        y="19"
        textAnchor="middle"
        fontFamily="Helvetica, Arial, sans-serif"
        fontWeight="900"
        fontSize="21"
        letterSpacing="-1"
      >
        TED
      </text>
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
}

export default function Footer() {
  const quickLinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/passes", label: "Passes" },
    { href: "/venue", label: "Venue" },
    { href: "/crew", label: "Crew" },
    { href: "/sponsors", label: "Sponsors" },
  ];

  const socialLinks = [
    {
      label: "Instagram",
      href: "https://www.instagram.com/tedxvssut/",
      icon: InstagramIcon,
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/company/tedxvssut/posts/",
      icon: LinkedinIcon,
    },
    {
      label: "YouTube",
      href: "https://www.youtube.com/@tedxvssut3083",
      icon: YoutubeIcon,
    },
    {
      label: "Email",
      href: "mailto:tedxvssut@gmail.com",
      icon: Mail,
    },
    {
      label: "TEDxVSSUT",
      href: "https://www.ted.com/tedx/events/69936",
      icon: TedIcon,
    },
  ];

  return (
    <footer className="w-full bg-black text-white border-t border-zinc-900">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-16">
        {/* Top Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              href="/"
              className="inline-block text-2xl font-black tracking-tight text-white"
            >
              TED<span className="text-red-600">x</span>VSSUT
            </Link>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-red-500">
              Dialects of Discovery
            </p>
            <p className="text-sm text-zinc-400 max-w-sm leading-relaxed">
              An independently organized TED event at Veer Surendra Sai
              University of Technology, Burla—celebrating ideas worth spreading
              through diverse voices and bold stories.
            </p>

            {/* Social Icons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {socialLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="h-9 w-auto min-w-[2.25rem] px-2 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-red-600/60 hover:text-red-500 text-zinc-400 flex items-center justify-center transition"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-300">
              Explore
            </h3>
            <ul className="grid grid-cols-2 sm:grid-cols-1 gap-2.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-zinc-400 hover:text-white transition"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Us */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-300">
              Contact Us
            </h3>
            <div className="space-y-3 text-sm text-zinc-400">
              <a
                href="tel:+917894058498"
                className="flex items-center gap-2.5 hover:text-white transition"
              >
                <Phone className="w-4 h-4 text-red-500 shrink-0" />
                <span>+91 78940 58498</span>
              </a>
              <a
                href="mailto:tedxvssut@gmail.com"
                className="flex items-center gap-2.5 hover:text-white transition break-all"
              >
                <Mail className="w-4 h-4 text-red-500 shrink-0" />
                <span>tedxvssut@gmail.com</span>
              </a>
            </div>
          </div>

          {/* Event Details */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-300">
              Event Details
            </h3>
            <div className="space-y-3 text-sm text-zinc-400">
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{EVENT_INFO.date}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>
                  E-Learning Center VSSUT, FWW3+52W, Burla, Odisha 768020
                </span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/passes"
                className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-950 hover:bg-red-600/10 border border-zinc-800 hover:border-red-600/60 text-xs font-bold uppercase tracking-wider text-zinc-200 transition"
              >
                Book Passes
                <ArrowUpRight className="w-3.5 h-3.5 text-red-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Legal / License Bar */}
        <div className="mt-12 pt-6 border-t border-zinc-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-500">
          <p>
            This independent TEDx event is operated under license from TED.
          </p>
          <p>© 2027 TEDxVSSUT. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}