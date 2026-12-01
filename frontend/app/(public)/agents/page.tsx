import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Compass,
  Cpu,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "AI Agents – InternAI",
  description:
    "Explore the Candidate Matching Agent, Smart Allocation Agent, and Readiness & Career Roadmap Agent powering InternAI.",
};

interface AgentSpec {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  accentText: string;
  accentBorder: string;
  accentBg: string;
  dotColor: string;
  icon: typeof Sparkles;
  inputs: string[];
  capabilities: string[];
  output: string;
  portalLabel: string;
}

const AGENTS: AgentSpec[] = [
  {
    id: "matching",
    badge: "Data & Semantic Scoring",
    title: "Candidate Matching Agent",
    subtitle:
      "Evaluates every student profile against internship requirements using multi-factor semantic scoring instead of simple keyword filters.",
    accentText: "text-blue-400",
    accentBorder: "border-blue-500/25",
    accentBg: "bg-blue-500/10",
    dotColor: "bg-blue-500 shadow-[0_0_12px_#3b82f6]",
    icon: Sparkles,
    inputs: [
      "Verified student skills, projects, and resume data",
      "CGPA, branch, degree, and academic records",
      "Preferred locations, sectors, and internship duration",
    ],
    capabilities: [
      "Semantic skill similarity and proficiency weighting",
      "Eligibility screening against minimum CGPA & qualification rules",
      "Ranked match scores with explainable suitability breakdown",
    ],
    output: "Ranked internship recommendations & per-applicant match scores.",
    portalLabel: "Available in Student & Company Dashboards",
  },
  {
    id: "allocation",
    badge: "Policy & Fairness Engine",
    title: "Smart Allocation Agent",
    subtitle:
      "Runs rule-based seat allocation that balances candidate merit, preference order, seat capacity, and reservation policies without manual bias.",
    accentText: "text-orange-400",
    accentBorder: "border-orange-500/25",
    accentBg: "bg-orange-500/10",
    dotColor: "bg-orange-500 shadow-[0_0_12px_#f97316]",
    icon: ShieldCheck,
    inputs: [
      "Approved company seat capacities and location quotas",
      "Reservation categories, rural/aspirational district rules",
      "Student preference rankings and verified match scores",
    ],
    capabilities: [
      "Enforces category reservation quotas and capacity limits",
      "Deterministic tie-breaking using merit and policy rules",
      "Supports reallocation rounds, swap requests, and audit logs",
    ],
    output: "Fair, auditable internship seat allocations for review & approval.",
    portalLabel: "Controlled in Admin Allocation & Fairness Console",
  },
  {
    id: "readiness",
    badge: "Growth & Simulation",
    title: "Readiness & Career Roadmap Agent",
    subtitle:
      "Helps students close skill gaps before applying by simulating profile improvements and generating step-by-step learning milestones.",
    accentText: "text-pink-400",
    accentBorder: "border-pink-500/25",
    accentBg: "bg-pink-500/10",
    dotColor: "bg-pink-500 shadow-[0_0_12px_#ec4899]",
    icon: Compass,
    inputs: [
      "Current skill inventory and assessment performance",
      "Target internship roles and industry sector benchmarks",
      "Missing or under-weighted technical & domain skills",
    ],
    capabilities: [
      "Skill-gap detection with priority learning milestones",
      "'What-If' simulator to test how new skills raise match scores",
      "Personalized readiness score & career roadmap tracking",
    ],
    output: "Actionable skill roadmap, readiness index, and What-If projections.",
    portalLabel: "Available in Student Readiness, Skill-Gap & What-If Pages",
  },
];

export default function AIAgentsPage() {
  return (
    <div className="relative min-h-screen bg-slate-50 text-slate-900 dark:bg-[#07090e] dark:text-white overflow-hidden">
      {/* Ambient Background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-24 left-1/4 h-[420px] w-[420px] rounded-full bg-blue-500/10 blur-[140px]" />
        <div className="absolute top-1/2 right-1/4 h-[460px] w-[460px] rounded-full bg-orange-500/10 blur-[140px]" />
        <div className="cyber-dots absolute inset-0 opacity-25" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-16">
        {/* Top Back Link & Header */}
        <div className="space-y-6">
          <Link
            href={ROUTES.home}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to Home
          </Link>

          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/25 bg-orange-500/10 px-3.5 py-1.5 text-xs font-semibold text-orange-600 dark:border-white/10 dark:bg-white/5 dark:text-orange-300">
              <Bot className="size-3.5" />
              InternAI Autonomous Agent Architecture
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl leading-tight">
              Meet the AI Agents Powering{" "}
              <span className="bg-gradient-to-r from-blue-600 via-orange-500 to-pink-500 dark:from-blue-400 dark:via-orange-400 dark:to-pink-400 bg-clip-text text-transparent">
                Smart Allocation
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
              InternAI coordinates three specialized agents across the internship
              lifecycle—from semantic candidate matching and policy-compliant seat
              allocation to student readiness and career roadmaps.
            </p>
          </div>
        </div>

        {/* Agent Cards */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {AGENTS.map((agent) => {
            const Icon = agent.icon;
            return (
              <div
                key={agent.id}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white/95 dark:border-white/10 dark:bg-[#0c101c]/85 p-7 sm:p-8 backdrop-blur-2xl shadow-lg dark:shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${agent.accentBorder} ${agent.accentBg} ${agent.accentText}`}
                    >
                      <span className={`size-2 rounded-full ${agent.dotColor}`} />
                      {agent.badge}
                    </span>
                    <Icon className={`size-5 ${agent.accentText}`} />
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                      {agent.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {agent.subtitle}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Inputs Used
                    </h3>
                    <ul className="space-y-2">
                      {agent.inputs.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                        >
                          <Cpu className="size-4 shrink-0 mt-0.5 text-slate-400 dark:text-slate-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      What It Does
                    </h3>
                    <ul className="space-y-2">
                      {agent.capabilities.map((cap) => (
                        <li
                          key={cap}
                          className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                        >
                          <CheckCircle2
                            className={`size-4 shrink-0 mt-0.5 ${agent.accentText}`}
                          />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8 pt-5 border-t border-slate-200 dark:border-white/10 space-y-2">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Output:{" "}
                    <span className="text-slate-800 dark:text-slate-200">{agent.output}</span>
                  </p>
                  <p className={`text-xs font-semibold ${agent.accentText}`}>
                    {agent.portalLabel}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="rounded-3xl border border-slate-200 bg-white/95 dark:border-white/10 dark:bg-[#0c101c]/80 p-8 sm:p-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between shadow-lg dark:shadow-none">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Ready to experience the AI Agents in action?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Create an account or sign in to access live recommendations,
              smart allocation runs, and readiness simulations inside your
              role-specific dashboard.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={ROUTES.register}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 px-6 py-3 text-sm font-bold shadow-md dark:shadow-[0_0_25px_rgba(255,255,255,0.28)] transition-all hover:bg-slate-800 dark:hover:bg-slate-100 hover:scale-105 active:scale-95"
            >
              Get Started
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href={ROUTES.login}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-100 text-slate-900 dark:border-white/15 dark:bg-white/5 dark:text-white px-6 py-3 text-sm font-semibold transition-colors hover:bg-slate-200 dark:hover:bg-white/10"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
