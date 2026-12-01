"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, BarChart2Icon, CheckCircle2Icon, ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface CaseStudy {
  id: "universities" | "corporates" | "government";
  label: string;
  metricTitle: string;
  metricBadge: string;
  bars: { label: string; height: string; color: string }[];
  quote: string;
  author: string;
  role: string;
  challenge: string;
  solution: string;
  outcome: string;
}

const CASE_STUDIES: CaseStudy[] = [
  {
    id: "universities",
    label: "Universities",
    metricTitle: "Quarterly Placement Growth",
    metricBadge: "+62.7% YoY",
    bars: [
      { label: "Q1", height: "45%", color: "bg-slate-700" },
      { label: "Q2", height: "60%", color: "bg-slate-600" },
      { label: "Q3", height: "78%", color: "bg-amber-600" },
      { label: "Q4", height: "98%", color: "bg-orange-500 shadow-[0_0_15px_#f97316]" },
    ],
    quote:
      "InternAI took the time to understand our student skill variance fully. The pre-matching and subsequent smart allocation stood out from the start and delivered 100% seat utilization.",
    author: "Sami Anand",
    role: "Associate Dean & Head of Department (Training & Placement, CSE & IT), LPU",
    challenge: "Manual resume shortlisting left qualified students from tier-2 branches unmatched.",
    solution: "Deployed Candidate Matching Agent + Skill-Gap Readiness simulator across departments.",
    outcome: "100% allocated seat utilization with transparent match score explanations.",
  },
  {
    id: "corporates",
    label: "Corporate Partners",
    metricTitle: "Shortlisting Velocity",
    metricBadge: "3.2x Faster",
    bars: [
      { label: "Q1", height: "38%", color: "bg-slate-700" },
      { label: "Q2", height: "54%", color: "bg-slate-600" },
      { label: "Q3", height: "76%", color: "bg-amber-600" },
      { label: "Q4", height: "94%", color: "bg-orange-500 shadow-[0_0_15px_#f97316]" },
    ],
    quote:
      "Instead of sifting through hundreds of unverified applications, our HR team receives pre-scored, eligibility-checked candidates ranked directly by project and skill fit.",
    author: "Meera Krishnan",
    role: "Head of Early Careers & Campus Hiring",
    challenge: "High applicant volume delayed internship offers and caused seat drop-offs.",
    solution: "Automated multi-factor candidate scoring with instant seat confirmation workflows.",
    outcome: "3.2x faster shortlisting cycle with higher intern-to-role relevance.",
  },
  {
    id: "government",
    label: "State Agencies",
    metricTitle: "Policy & Quota Compliance",
    metricBadge: "100% Audited",
    bars: [
      { label: "Q1", height: "72%", color: "bg-slate-700" },
      { label: "Q2", height: "84%", color: "bg-slate-600" },
      { label: "Q3", height: "93%", color: "bg-amber-600" },
      { label: "Q4", height: "100%", color: "bg-orange-500 shadow-[0_0_15px_#f97316]" },
    ],
    quote:
      "Every allocation round enforces reservation quotas, aspirational district representation, and deterministic tie-breaking with a complete audit trail for governance review.",
    author: "Rajeshwar Nair",
    role: "Nodal Officer, State Internship Cell",
    challenge: "Ensuring zero manual bias and strict category quota compliance across districts.",
    solution: "Rule-based Smart Allocation Agent with Gini fairness monitoring and audit logs.",
    outcome: "100% policy-compliant allocations with explainable selection reasons.",
  },
];

const INTEGRATIONS = [
  { name: "DigiLocker", role: "Govt ID & Documents", detail: "Student identity & academic credential verification", color: "border-blue-500/40 text-blue-400" },
  { name: "AICTE Portal", role: "Institution Accreditation", detail: "College & branch eligibility sync", color: "border-orange-500/40 text-orange-400" },
  { name: "NATS / NAPS", role: "Stipend & Apprenticeship", detail: "Direct apprenticeship & stipend workflow", color: "border-emerald-500/40 text-emerald-400" },
  { name: "LinkedIn", role: "Skill & Endorsement Sync", detail: "Profile experience & skill import", color: "border-cyan-500/40 text-cyan-400" },
  { name: "GitHub", role: "Code Repository Scoring", detail: "Live project & commit activity verification", color: "border-purple-500/40 text-purple-400" },
  { name: "Google Cloud", role: "Cloud Storage & Gemini AI", detail: "Resume parsing & semantic matching", color: "border-pink-500/40 text-pink-400" },
  { name: "Workday / HRMS", role: "Corporate Candidate Sync", detail: "Enterprise HR onboarding handoff", color: "border-amber-500/40 text-amber-400" },
  { name: "PM Scheme API", role: "Central Quota Verification", detail: "Scheme-wide reservation & capacity rules", color: "border-rose-500/40 text-rose-400" },
];

export function IntegrationsSection() {
  const [activeTab, setActiveTab] = useState<CaseStudy["id"]>("universities");
  const [showAllStudies, setShowAllStudies] = useState(false);
  const [expandedStudy, setExpandedStudy] = useState(false);
  const [showIntegrationDetails, setShowIntegrationDetails] = useState(false);

  const activeStudy = CASE_STUDIES.find((item) => item.id === activeTab) ?? CASE_STUDIES[0];

  return (
    <section id="integrations" className="relative bg-slate-50 dark:bg-[#07090e] py-24 sm:py-32 border-b border-slate-200 dark:border-white/[0.06] overflow-hidden text-slate-900 dark:text-white">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-1/4 right-1/3 h-[500px] w-[500px] rounded-full bg-orange-600/10 blur-[140px]" />
        <div className="cyber-dots absolute inset-0 opacity-20" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-24">
        {/* Top Case Studies Showcase */}
        <div>
          {/* Badge & Top Action */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-6">
            <span className="rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-white/5 px-4 py-1.5 text-xs font-bold text-slate-900 dark:text-white backdrop-blur-md">
              Case Studies
            </span>
            <button
              type="button"
              onClick={() => setShowAllStudies((prev) => !prev)}
              className="rounded-xl border border-slate-200 bg-white dark:border-white/15 dark:bg-white/5 px-5 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 transition-all hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
            >
              {showAllStudies ? "Show single view" : "See all case studies"}
            </button>
          </div>

          {/* Title & Tabs */}
          <div className="mt-8 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
                Remarkable results for <br />
                every size institution.
              </h2>
            </div>

            {!showAllStudies && (
              <div className="flex items-center gap-4 border-b border-slate-200 dark:border-white/10 pb-2">
                {CASE_STUDIES.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setExpandedStudy(false);
                    }}
                    className={cn(
                      "pb-2 text-sm font-semibold transition-all relative",
                      activeTab === tab.id
                        ? "text-primary"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    )}
                  >
                    {tab.label}
                    {activeTab === tab.id && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full shadow-[0_0_8px_var(--theme-glow)]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Case Study Featured Card or All Studies Grid */}
          {showAllStudies ? (
            <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {CASE_STUDIES.map((study) => (
                <div
                  key={study.id}
                  className="rounded-3xl border border-slate-200 bg-white/95 dark:border-white/10 dark:bg-[#0c101c]/80 p-7 backdrop-blur-2xl flex flex-col justify-between space-y-6 shadow-sm dark:shadow-none"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                        {study.label}
                      </span>
                      <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {study.metricBadge}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                      &ldquo;{study.quote}&rdquo;
                    </p>
                    <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#07090e]/80 p-3.5 text-xs text-slate-700 dark:text-slate-300">
                      <p><span className="font-semibold text-slate-900 dark:text-white">Challenge:</span> {study.challenge}</p>
                      <p><span className="font-semibold text-slate-900 dark:text-white">Solution:</span> {study.solution}</p>
                      <p><span className="font-semibold text-emerald-600 dark:text-emerald-400">Outcome:</span> {study.outcome}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{study.author}</p>
                    <p className="text-xs text-orange-600 dark:text-orange-400">{study.role}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 rounded-3xl border border-slate-200 bg-white/95 dark:border-white/10 dark:bg-[#0c101c]/80 p-8 sm:p-12 backdrop-blur-2xl shadow-lg dark:shadow-[0_20px_70px_rgba(0,0,0,0.4)]">
              {/* Left Visual: Growth Simulation & Metrics */}
              <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#07090e] p-6 shadow-inner relative overflow-hidden">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <BarChart2Icon className="size-4 text-orange-500 dark:text-orange-400" />
                    <span className="font-mono text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {activeStudy.metricTitle}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    {activeStudy.metricBadge}
                  </span>
                </div>

                <div className="mt-6 flex items-end justify-between gap-3 h-40 pt-4 px-2">
                  {activeStudy.bars.map((bar) => (
                    <div key={bar.label} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full rounded-t-lg bg-slate-200 dark:bg-slate-800/80 h-32 flex items-end">
                        <div
                          className={cn("w-full rounded-t-lg transition-all duration-500", bar.color)}
                          style={{ height: bar.height }}
                        />
                      </div>
                      <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">{bar.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Testimonial Quote */}
              <div className="lg:col-span-6 space-y-4 lg:pl-6">
                <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed italic">
                  &ldquo;{activeStudy.quote}&rdquo;
                </p>

                <div>
                  <p className="text-base font-bold text-slate-900 dark:text-white">{activeStudy.author}</p>
                  <p className="text-xs text-orange-600 dark:text-orange-400">{activeStudy.role}</p>
                </div>

                {expandedStudy && (
                  <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#07090e]/80 p-4 text-xs text-slate-700 dark:text-slate-300">
                    <p className="flex items-start gap-2">
                      <CheckCircle2Icon className="size-3.5 text-orange-500 dark:text-orange-400 shrink-0 mt-0.5" />
                      <span><strong className="text-slate-900 dark:text-white">Challenge:</strong> {activeStudy.challenge}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <CheckCircle2Icon className="size-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                      <span><strong className="text-slate-900 dark:text-white">Solution:</strong> {activeStudy.solution}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <CheckCircle2Icon className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span><strong className="text-emerald-600 dark:text-emerald-400">Outcome:</strong> {activeStudy.outcome}</span>
                    </p>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setExpandedStudy((prev) => !prev)}
                    className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200 underline underline-offset-4 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                  >
                    <span>{expandedStudy ? "Hide case study details" : "Read full case study"}</span>
                    {expandedStudy ? (
                      <ChevronUpIcon className="size-3.5" />
                    ) : (
                      <ChevronDownIcon className="size-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Section: Ecosystem Integrations */}
        <div className="text-center pt-10">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
            Ecosystem integrations with your <br />
            <span className="bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 dark:from-orange-400 dark:via-pink-400 dark:to-purple-400 bg-clip-text text-transparent">
              key platforms
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-base text-slate-600 dark:text-slate-400">
            Connect verification, skill-scoring, and institutional portals in one unified allocation workflow.
          </p>

          <div className="relative mt-16 max-w-4xl mx-auto rounded-3xl border border-slate-200 bg-white/95 dark:border-white/10 dark:bg-[#0c101c]/70 p-10 backdrop-blur-xl shadow-lg dark:shadow-none">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 items-stretch">
              {INTEGRATIONS.map((tool) => (
                <div
                  key={tool.name}
                  className={cn(
                    "rounded-2xl border bg-slate-50 dark:bg-[#07090e]/80 p-4 text-center transition-all duration-300 hover:scale-105 hover:bg-white dark:hover:bg-[#07090e] flex flex-col justify-center",
                    tool.color
                  )}
                >
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{tool.name}</p>
                  <p className="mt-1 text-[10px] text-slate-600 dark:text-slate-400">{tool.role}</p>
                  {showIntegrationDetails && (
                    <p className="mt-2 pt-2 border-t border-slate-200 dark:border-white/10 text-[10px] text-slate-700 dark:text-slate-300 leading-relaxed">
                      {tool.detail}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowIntegrationDetails((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-xl border border-primary/50 bg-primary/10 px-7 py-3 text-xs font-bold text-primary backdrop-blur-md shadow-[0_0_20px_var(--theme-glow)] transition-all hover:bg-primary hover:text-white"
              >
                <span>{showIntegrationDetails ? "Hide integration details" : "Inspect integration details"}</span>
                {showIntegrationDetails ? (
                  <ChevronUpIcon className="size-3.5" />
                ) : (
                  <ChevronDownIcon className="size-3.5" />
                )}
              </button>

              <Link
                href={ROUTES.login}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-100/80 dark:border-white/15 dark:bg-white/5 px-6 py-3 text-xs font-bold text-slate-900 dark:text-slate-200 transition-all hover:bg-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <span>Connect in Portal</span>
                <ArrowRightIcon className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
