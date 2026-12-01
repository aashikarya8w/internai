"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, SparklesIcon, ShieldCheckIcon, CpuIcon } from "lucide-react";
import { ROUTES, SCHEME_CODE } from "@/lib/constants";
import { fetchPublicStats, type PublicStats } from "@/services/publicService";

export function HeroSection() {
  const [stats, setStats] = useState<PublicStats | null>(null);

  useEffect(() => {
    let active = true;

    const loadStats = async () => {
      const data = await fetchPublicStats();
      if (active && data) {
        setStats(data);
      }
    };

    loadStats();
    const interval = setInterval(loadStats, 30000);
    window.addEventListener("focus", loadStats);

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", loadStats);
    };
  }, []);

  return (
    <section id="top" className="relative overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#07090e] dark:text-white pt-16 pb-24 lg:pt-20 lg:pb-32 border-b border-slate-200 dark:border-white/[0.06]">
      {/* Radiant Solar Amber Aura Background (Matching Screenshot 1) */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {/* Large Warm Theme Glow on the Right Side */}
        <div
          className="absolute -top-32 right-0 lg:right-[-100px] h-[720px] w-[720px] rounded-full blur-[120px] opacity-25"
          style={{
            background: "radial-gradient(circle, var(--theme-color, #f97316) 0%, transparent 70%)",
          }}
        />
        {/* Subtle Purple / Magenta Backlight */}
        <div
          className="absolute top-20 right-[15%] h-[400px] w-[400px] rounded-full blur-[100px] opacity-20"
          style={{
            background: "radial-gradient(circle, #a855f7 0%, transparent 70%)",
          }}
        />
        {/* Ambient Top Glow */}
        <div
          className="absolute top-0 left-1/4 h-[350px] w-[600px] rounded-full blur-[140px] opacity-15"
          style={{
            background: "radial-gradient(circle, var(--theme-color, #f97316) 0%, transparent 70%)",
          }}
        />
        {/* Cyber micro-dot overlay */}
        <div className="cyber-dots absolute inset-0 opacity-40" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          
          {/* Left Column: Headline, Subtitle, CTAs */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary backdrop-blur-md shadow-[0_0_15px_var(--theme-glow)]">
              <SparklesIcon className="size-3.5 text-primary animate-pulse" />
              <span>{SCHEME_CODE} · AI Smart Allocation Engine</span>
            </div>

            {/* Main Headline (Matching Screenshot 1 Typography) */}
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl xl:text-[68px] leading-[1.08]">
              Where future leaders <br />
              <span className="text-primary">
                go to grow
              </span>
            </h1>

            {/* Subtitle */}
            <p className="max-w-xl text-base sm:text-lg text-slate-600 dark:text-slate-300/90 leading-relaxed font-normal">
              Unite students, companies, and institutions on one AI-powered customer platform that
              delivers intelligent matching, transparent quotas, and results fast.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href={ROUTES.register}
                className="group relative inline-flex items-center justify-center gap-2.5 rounded-xl btn-theme-glow px-7 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Try InternAI for free</span>
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href={ROUTES.login}
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white/80 px-6 py-3.5 text-sm font-semibold text-slate-800 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 backdrop-blur-md transition-all hover:border-slate-400 hover:bg-white dark:hover:border-white/30 dark:hover:bg-white/10 dark:hover:text-white"
              >
                Sign In to Portal
              </Link>
            </div>

            {/* Quick Trust Highlights (Live from MongoDB) */}
            <div className="grid grid-cols-3 gap-3 pt-6 border-t border-slate-200 dark:border-white/10 max-w-lg">
              <div>
                <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {stats ? stats.totalStudents.toLocaleString() : "—"}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">Students Registered</p>
              </div>
              <div>
                <p className="text-2xl font-black text-primary tracking-tight">
                  {stats ? `${stats.avgMatchScore}%` : "—"}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">Allocation Accuracy</p>
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {stats ? stats.totalCompanies.toLocaleString() : "—"}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">Partner Companies</p>
              </div>
            </div>

          </div>

          {/* Right Column: Glowing Cybernetic AI Head & Interactive Mesh (Matching Screenshot 1) */}
          <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
            
            {/* Solar Halo Orb behind Head */}
            <div
              className="absolute -top-12 right-0 sm:right-6 size-[380px] sm:size-[460px] rounded-full opacity-45 blur-[70px] -z-10"
              style={{
                background: "radial-gradient(circle, var(--theme-color, #f97316) 0%, transparent 70%)",
              }}
            />

            {/* Cyber AI Head Graphic Card Container */}
            <div className="relative w-full max-w-[420px] rounded-3xl border border-slate-200/80 bg-slate-900/95 dark:border-white/10 dark:bg-[#0c101a]/70 p-6 backdrop-blur-2xl shadow-xl dark:shadow-[0_25px_70px_rgba(0,0,0,0.65)] overflow-hidden group">
              
              {/* Inner glowing corner flare */}
              <div
                className="pointer-events-none absolute -top-10 -right-10 size-40 rounded-full opacity-35 blur-2xl"
                style={{ background: "var(--theme-color, #f97316)" }}
              />
              
              {/* Top Card Bar */}
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className="size-2 rounded-full bg-emerald-400 -ml-4" />
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-300">
                    Live Neural Engine
                  </span>
                </div>
                <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary border border-primary/30">
                  SIH25033
                </span>
              </div>

              {/* Glowing 3D Cybernetic Head Illustration */}
              <div className="relative flex items-center justify-center py-6">
                
                {/* SVG Cybernetic AI Head with glowing wireframe lattice */}
                <div className="relative size-[260px] flex items-center justify-center">
                  
                  {/* Concentric Halo Rings */}
                  <div className="absolute inset-0 rounded-full border border-primary/25 animate-[spin_24s_linear_infinite]" />
                  <div className="absolute inset-4 rounded-full border border-dashed border-primary/30 animate-[spin_18s_linear_infinite_reverse]" />
                  
                  {/* High-Tech Glowing Head SVG */}
                  <svg
                    viewBox="0 0 200 240"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="size-56"
                    style={{ filter: "drop-shadow(0 0 22px var(--theme-glow))" }}
                  >
                    {/* Head Silhouette Lattice */}
                    <path
                      d="M100 20 C60 20, 35 55, 35 105 C35 155, 60 195, 80 220 L120 220 C140 195, 165 155, 165 105 C165 55, 140 20, 100 20 Z"
                      stroke="var(--theme-color, #f97316)"
                      strokeWidth="1.5"
                      strokeDasharray="4 2"
                      fill="url(#headGradient)"
                    />

                    {/* Facial Wireframe Lines */}
                    <line x1="100" y1="20" x2="100" y2="220" stroke="var(--theme-color, #f97316)" strokeWidth="1" strokeOpacity="0.4" />
                    <line x1="50" y1="90" x2="150" y2="90" stroke="var(--theme-color, #f97316)" strokeWidth="1" strokeOpacity="0.5" />
                    <line x1="60" y1="125" x2="140" y2="125" stroke="var(--theme-color, #f97316)" strokeWidth="1" strokeOpacity="0.6" />
                    <line x1="75" y1="170" x2="125" y2="170" stroke="var(--theme-color, #f97316)" strokeWidth="1" strokeOpacity="0.5" />

                    {/* Polygon Lattice Contours */}
                    <polygon points="100,20 60,70 100,80 140,70" stroke="var(--theme-color, #f97316)" strokeWidth="1" fill="var(--theme-color, #f97316)" fillOpacity="0.1" />
                    <polygon points="60,70 40,110 80,120 100,80" stroke="var(--theme-color, #f97316)" strokeWidth="0.8" fill="var(--theme-color, #f97316)" fillOpacity="0.08" />
                    <polygon points="140,70 160,110 120,120 100,80" stroke="var(--theme-color, #f97316)" strokeWidth="0.8" fill="var(--theme-color, #f97316)" fillOpacity="0.08" />
                    <polygon points="80,120 100,150 120,120 100,80" stroke="var(--theme-color, #f97316)" strokeWidth="1.2" fill="var(--theme-color, #f97316)" fillOpacity="0.15" />
                    <polygon points="80,120 70,170 100,185 100,150" stroke="var(--theme-color, #f97316)" strokeWidth="0.8" fill="var(--theme-color, #f97316)" fillOpacity="0.1" />
                    <polygon points="120,120 130,170 100,185 100,150" stroke="var(--theme-color, #f97316)" strokeWidth="0.8" fill="var(--theme-color, #f97316)" fillOpacity="0.1" />
                    <polygon points="70,170 85,215 100,218 100,185" stroke="var(--theme-color, #f97316)" strokeWidth="0.8" fill="var(--theme-color, #f97316)" fillOpacity="0.08" />
                    <polygon points="130,170 115,215 100,218 100,185" stroke="var(--theme-color, #f97316)" strokeWidth="0.8" fill="var(--theme-color, #f97316)" fillOpacity="0.08" />

                    {/* The Bold Glowing Forehead "AI" Inscription */}
                    <text
                      x="100"
                      y="70"
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="24"
                      fontWeight="900"
                      fontFamily="sans-serif"
                      letterSpacing="2"
                      style={{ filter: "drop-shadow(0 0 10px var(--theme-color, #f97316))" }}
                    >
                      AI
                    </text>

                    {/* Glowing Eyes */}
                    <ellipse cx="78" cy="115" rx="9" ry="4" fill="var(--theme-color, #f97316)" />
                    <ellipse cx="122" cy="115" rx="9" ry="4" fill="var(--theme-color, #f97316)" />
                    <circle cx="78" cy="115" r="2.5" fill="#ffffff" />
                    <circle cx="122" cy="115" r="2.5" fill="#ffffff" />

                    {/* Gradients */}
                    <defs>
                      <linearGradient id="headGradient" x1="100" y1="20" x2="100" y2="220" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="var(--theme-color, #f97316)" stopOpacity="0.32" />
                        <stop offset="50%" stopColor="var(--theme-color, #f97316)" stopOpacity="0.14" />
                        <stop offset="100%" stopColor="#07090e" stopOpacity="0.6" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>

              {/* Floating Badges inside Card */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <CpuIcon className="size-3.5 text-primary" />
                    <span className="text-slate-300">Smart Allocation Engine</span>
                  </div>
                  <span className="font-mono font-bold text-primary">
                    {stats ? `${stats.avgMatchScore}% Matched` : "—"}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <ShieldCheckIcon className="size-3.5 text-emerald-400" />
                    <span className="text-slate-300">Bias & Quota Constraints</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-400">
                    {stats ? `${stats.fairnessScore}% Fair` : "—"}
                  </span>
                </div>
              </div>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
