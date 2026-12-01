"use client";

import { useState } from "react";
import Link from "next/link";
import { MenuIcon, XIcon, ArrowRightIcon } from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { ROUTES } from "@/lib/constants";

const NAV_LINKS = [
  { label: "Overview",     href: "/#top"          },
  { label: "AI Matching",  href: "/#features"     },
  { label: "AI Agents",    href: "/#agents"       },
  { label: "Radar Hubs",   href: "/#hubs"         },
  { label: "Integrations", href: "/#integrations" },
  { label: "Portals",      href: "/#portals"      },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 dark:border-white/[0.08] dark:bg-[#07090e]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Left: Logo */}
        <div className="flex items-center gap-8">
          <Logo href="/" />
          
          {/* Desktop Nav Links */}
          <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-300 transition-colors hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right: Theme Toggle & Sign in Buttons (Exact Match to Screenshot 1 "Log in" pill) */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />

          <Link
            href={ROUTES.login}
            className="rounded-xl border border-slate-200 bg-slate-100/80 px-4 py-2 text-xs font-bold text-slate-900 dark:border-white/15 dark:bg-white/5 dark:text-white backdrop-blur-md transition-all hover:bg-slate-200/80 dark:hover:bg-white/10 dark:hover:border-white/30"
          >
            Log in
          </Link>

          <Link
            href={ROUTES.register}
            className="inline-flex items-center gap-1.5 rounded-xl btn-theme-glow px-4 py-2 text-xs font-bold text-white transition-all hover:scale-105"
          >
            <span>Get Started</span>
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            {open ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-slate-200 bg-white/95 dark:border-white/10 dark:bg-[#07090e]/95 px-4 py-4 md:hidden backdrop-blur-2xl">
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 dark:border-white/10 pt-3">
              <Link
                href={ROUTES.login}
                onClick={() => setOpen(false)}
                className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-center text-sm font-bold text-slate-900 dark:border-white/15 dark:bg-white/5 dark:text-white"
              >
                Log in
              </Link>
              <Link
                href={ROUTES.register}
                onClick={() => setOpen(false)}
                className="rounded-xl btn-theme-glow px-4 py-2.5 text-center text-sm font-bold text-white"
              >
                Get Started Free
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
