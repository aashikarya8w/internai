"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  TrendingUpIcon,
  SparklesIcon,
  BookOpenIcon,
  CheckCircle2Icon,
  AlertTriangleIcon,
  ArrowRightIcon,
  ZapIcon,
  ExternalLinkIcon,
  AwardIcon,
  TargetIcon,
} from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { useStudent } from "@/hooks/useStudent";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const TARGET_SKILLS = [
  {
    skillName: "TypeScript",
    requiredLevel: 85,
    impactBoost: "+6% Match",
    hoursNeeded: "12 hours",
    resources: [
      { title: "TypeScript Deep Dive & Generics", type: "Book / Docs", isFree: true, url: "https://www.typescriptlang.org/docs/" },
      { title: "Total TypeScript by Matt Pocock", type: "Course", isFree: false, url: "https://www.totaltypescript.com/" },
    ],
  },
  {
    skillName: "System Design",
    requiredLevel: 75,
    impactBoost: "+9% Match",
    hoursNeeded: "24 hours",
    resources: [
      { title: "System Design Primer – GitHub Open Source", type: "Article / Guide", isFree: true, url: "https://github.com/donnemartin/system-design-primer" },
      { title: "Grokking Microservices & Scalability", type: "Interactive", isFree: false, url: "https://www.educative.io/" },
    ],
  },
  {
    skillName: "Docker",
    requiredLevel: 70,
    impactBoost: "+8% Match",
    hoursNeeded: "16 hours",
    resources: [
      { title: "Docker Official Fast Track Tutorial", type: "Article", isFree: true, url: "https://docs.docker.com/get-started/" },
      { title: "Docker & Kubernetes for Cloud Deployments", type: "Course", isFree: false, url: "https://www.udemy.com/" },
    ],
  },
  {
    skillName: "React",
    requiredLevel: 90,
    impactBoost: "+4% Match",
    hoursNeeded: "6 hours",
    resources: [
      { title: "React 19 Server Components & Actions", type: "Docs", isFree: true, url: "https://react.dev/" },
      { title: "Epic React by Kent C. Dodds", type: "Masterclass", isFree: false, url: "https://epicreact.dev/" },
    ],
  },
  {
    skillName: "AWS",
    requiredLevel: 70,
    impactBoost: "+7% Match",
    hoursNeeded: "18 hours",
    resources: [
      { title: "AWS Cloud Practitioner Essentials", type: "Course", isFree: true, url: "https://explore.skillbuilder.aws/" },
    ],
  },
  {
    skillName: "SQL",
    requiredLevel: 80,
    impactBoost: "+5% Match",
    hoursNeeded: "10 hours",
    resources: [
      { title: "PostgreSQL Interactive Tutorial", type: "Docs", isFree: true, url: "https://www.postgresqltutorial.com/" },
    ],
  },
];

const RESOURCE_MAP: Record<string, { title: string; type: string; isFree: boolean; url: string }[]> = {
  typescript: [
    { title: "TypeScript Deep Dive & Generics", type: "Docs", isFree: true, url: "https://www.typescriptlang.org/docs/" },
  ],
  "system design": [
    { title: "System Design Primer – GitHub Open Source", type: "Guide", isFree: true, url: "https://github.com/donnemartin/system-design-primer" },
  ],
  docker: [
    { title: "Docker Official Fast Track Tutorial", type: "Docs", isFree: true, url: "https://docs.docker.com/get-started/" },
  ],
  react: [
    { title: "React Official Documentation", type: "Docs", isFree: true, url: "https://react.dev/" },
  ],
  aws: [
    { title: "AWS Cloud Practitioner Essentials", type: "Course", isFree: true, url: "https://explore.skillbuilder.aws/" },
  ],
  sql: [
    { title: "PostgreSQL Interactive Tutorial", type: "Docs", isFree: true, url: "https://www.postgresqltutorial.com/" },
  ],
  python: [
    { title: "Python Official Tutorial", type: "Docs", isFree: true, url: "https://docs.python.org/3/tutorial/" },
  ],
  "node.js": [
    { title: "Node.js Official Learn Guide", type: "Docs", isFree: true, url: "https://nodejs.org/en/learn" },
  ],
};

export default function SkillGapPage() {
  const { student, recommendations, stats } = useStudent();

  const skillGaps = useMemo(() => {
    const levelScore: Record<string, number> = {
      beginner: 40,
      intermediate: 65,
      advanced: 85,
      expert: 95,
    };

    const ownedMap = new Map<string, number>();
    const details = (student as any)?.skillDetails || student?.skills || [];
    details.forEach((s: any) => {
      const name = (typeof s === "string" ? s : s?.name || "").toLowerCase().trim();
      const lvl = (typeof s === "object" && s?.level ? s.level : "intermediate").toLowerCase();
      if (name) ownedMap.set(name, levelScore[lvl] ?? 65);
    });

    // Aggregate ALL required skills (both missing and matched) from recommended internships
    const reqFreq = new Map<string, number>();
    recommendations.forEach((rec: any) => {
      [...(rec.missingSkills || []), ...(rec.matchedSkills || [])].forEach((sk: string) => {
        const clean = sk.trim();
        if (clean) reqFreq.set(clean, (reqFreq.get(clean) || 0) + 1);
      });
    });

    if (reqFreq.size > 0) {
      const totalRecs = Math.max(1, recommendations.length);
      return Array.from(reqFreq.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([skillName, freq]) => {
          const lower = skillName.toLowerCase();
          const currentLevel = ownedMap.get(lower) ?? 0;
          const requiredLevel = Math.max(50, Math.round((freq / totalRecs) * 100));
          const gap = Math.max(0, requiredLevel - currentLevel);
          const resources = RESOURCE_MAP[lower] || [
            {
              title: `Learn ${skillName} — MDN / Official Docs & Roadmap`,
              type: "Guide",
              isFree: true,
              url: `https://roadmap.sh/search?q=${encodeURIComponent(skillName)}`,
            },
          ];
          return {
            skillName,
            currentLevel,
            requiredLevel,
            gap,
            roleNote: `Required in ${freq} of ${totalRecs} matched roles`,
            impactBoost: gap === 0 ? "Target Met ✓" : `+${Math.round((freq / totalRecs) * 15) || 2}% Match`,
            hoursNeeded: gap === 0 ? "0 hours" : `${Math.max(4, Math.round((gap / 100) * 20))} hours`,
            resources,
          };
        });
    }

    // Fallback: compare resume skills against core industry skills
    return TARGET_SKILLS.map((t) => {
      let currentLevel = 0;
      for (const [k, v] of ownedMap.entries()) {
        if (k.includes(t.skillName.toLowerCase()) || t.skillName.toLowerCase().includes(k)) {
          currentLevel = v;
          break;
        }
      }
      const gap = Math.max(0, t.requiredLevel - currentLevel);
      return { ...t, currentLevel, gap };
    });
  }, [student, recommendations]);

  const gapsCount = skillGaps.filter((g) => g.gap > 15).length;
  const projectedScore = Math.min(99, (stats.topMatchScore || 65) + Math.min(20, gapsCount * 4));
  const benchmarkLabel =
    student?.interests?.length > 0
      ? student.interests.slice(0, 2).join(" & ")
      : student?.branch || "Software & Technical Roles";

  return (
    <div className="space-y-6 pb-16 animate-in fade-in duration-300">
      
      {/* ─────────────────────────────────────────────────────────────
          1. HEADER
          ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              Skill Gap <span className="bg-gradient-to-r from-primary via-orange-400 to-amber-400 bg-clip-text text-transparent">Analysis</span>
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary shadow-[0_0_10px_var(--theme-glow)]">
              <SparklesIcon className="size-3" />
              AI Diagnostics
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground font-medium">
            Benchmark your profile against industry internship requirements to maximize match scores.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <LinkButton
            href={ROUTES.student.whatIf}
            size="sm"
            className="rounded-xl shadow-[0_0_20px_var(--theme-glow)] bg-gradient-to-r from-primary to-orange-500 hover:scale-105 transition-all text-xs font-bold gap-1.5"
          >
            <ZapIcon className="size-3.5" />
            <span>Simulate in What-If Twin</span>
          </LinkButton>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. FEATURE HERO BANNER
          ───────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-r from-primary/20 via-primary/10 to-purple-900/20 p-6 sm:p-8 backdrop-blur-xl shadow-[0_15px_40px_rgba(0,0,0,0.35)]">
        <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-primary/25 blur-3xl" />

        <div className="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/15 px-3 py-1 text-xs font-bold text-primary shadow-[0_0_12px_var(--theme-glow)]">
              <TargetIcon className="size-3.5 animate-pulse" />
              <span>Target Benchmark: {benchmarkLabel}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
              Close {gapsCount} Skill {gapsCount === 1 ? "Gap" : "Gaps"} to Boost Your Match Scores
            </h2>
            <p className="max-w-xl text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Analyzed {student?.skills?.length ?? 0} skills from your resume against {recommendations.length} live internship recommendations. Mastering the prioritized competencies below will elevate your placement probability.
            </p>
          </div>

          <div className="flex flex-col gap-2 lg:col-span-4 lg:items-end">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-right">
              <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase">Projected Match Score</span>
              <p className="text-2xl font-black text-emerald-500 dark:text-emerald-400">{projectedScore}% Match Potential</p>
            </div>
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3. SUMMARY METRIC CARDS
          ───────────────────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="rounded-2xl border border-border/80 bg-card/90 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground font-mono">
                Verified Skills
              </p>
              <p className="mt-1 text-3xl font-black text-foreground">
                {student?.skills?.length ?? 0}
              </p>
            </div>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-400 border border-blue-500/25">
              <CheckCircle2Icon className="size-5" />
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/80 bg-card/90 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground font-mono">
                Gaps Identified
              </p>
              <p className="mt-1 text-3xl font-black text-amber-500">
                {skillGaps.filter((g) => g.gap > 15).length}
              </p>
            </div>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400 border border-amber-500/25">
              <AlertTriangleIcon className="size-5" />
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/80 bg-card/90 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground font-mono">
                Near Proficiency
              </p>
              <p className="mt-1 text-3xl font-black text-emerald-500">
                {skillGaps.filter((g) => g.gap <= 20).length}
              </p>
            </div>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              <TrendingUpIcon className="size-5" />
            </div>
          </div>
        </Card>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3B. YOUR RESUME SKILLS (EXTRACTED FROM CV)
          ───────────────────────────────────────────────────────────── */}
      <Card className="rounded-2xl border border-border/80 bg-card/90 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <CheckCircle2Icon className="size-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-foreground">Skills Extracted from Your Resume</h3>
          </div>
          <Link href={ROUTES.student.resume} className="text-xs font-semibold text-primary hover:underline">
            Update Resume →
          </Link>
        </div>
        {(student?.skills?.length ?? 0) === 0 ? (
          <p className="text-xs text-muted-foreground italic">
            No resume skills found yet. Upload your PDF resume on the Resume page to run a personalized skill gap analysis.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {student.skills.map((sk: any, idx: number) => {
              const label = typeof sk === "string" ? sk : sk?.name || "";
              return (
                <span
                  key={label || idx}
                  className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400"
                >
                  ✓ {label}
                </span>
              );
            })}
          </div>
        )}
      </Card>

      {/* ─────────────────────────────────────────────────────────────
          4. GAP CARDS WITH DUAL COMPARATOR BARS & RESOURCES
          ───────────────────────────────────────────────────────────── */}
      <div className="space-y-4">
        {[...skillGaps].sort((a, b) => b.gap - a.gap).map((gap) => {
          const isCritical = gap.gap >= 35;
          return (
            <Card key={gap.skillName} className="rounded-3xl border border-border/80 bg-card/90 p-6 backdrop-blur-xl shadow-sm hover:border-primary/40 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border/60 pb-4 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "size-10 rounded-2xl flex items-center justify-center shrink-0 font-bold",
                    isCritical ? "bg-rose-500/15 text-rose-400 border border-rose-500/30" : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                  )}>
                    <TargetIcon className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-foreground">
                      {gap.skillName}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {(gap as any).roleNote ? `${(gap as any).roleNote} · ` : ""}
                      Estimated learning investment: <span className="text-foreground font-semibold font-mono">{gap.hoursNeeded}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-primary/10 border border-primary/25 px-2.5 py-1 text-xs font-bold text-primary font-mono">
                    {gap.impactBoost}
                  </span>
                  <span className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-bold font-mono",
                    isCritical
                      ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                      : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                  )}>
                    Gap: {gap.gap}%
                  </span>
                </div>
              </div>

              {/* Progress Comparison */}
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border/60 bg-muted/20 p-3.5 space-y-1.5 dark:border-white/10 dark:bg-white/[0.02]">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-muted-foreground">Your Verified Level</span>
                    <span className="text-foreground font-mono">{gap.currentLevel}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-muted/60 overflow-hidden dark:bg-white/[0.06]">
                    <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${gap.currentLevel}%` }} />
                  </div>
                </div>

                <div className="rounded-2xl border border-border/60 bg-muted/20 p-3.5 space-y-1.5 dark:border-white/10 dark:bg-white/[0.02]">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-muted-foreground">Target Role Requirement</span>
                    <span className="text-emerald-500 font-mono">{gap.requiredLevel}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-muted/60 overflow-hidden dark:bg-white/[0.06]">
                    <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${gap.requiredLevel}%` }} />
                  </div>
                </div>
              </div>

              {/* Learning Resources */}
              <div className="mt-4 pt-3 border-t border-border/40 dark:border-white/5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground font-mono mb-2.5">
                  AI-Curated Upskilling Pathways
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {gap.resources.map((r) => (
                    <a
                      key={r.title}
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-muted/30 p-2.5 hover:border-primary/50 hover:bg-muted/50 transition-all dark:border-white/10 dark:bg-white/[0.03]"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <BookOpenIcon className="size-4 text-primary shrink-0 group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                          {r.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className={cn(
                          "text-[10px] font-mono px-2 py-0.5 rounded-full",
                          r.isFree ? "bg-emerald-500/15 text-emerald-400 font-bold" : "bg-muted text-muted-foreground"
                        )}>
                          {r.isFree ? "Free" : "Certified"}
                        </span>
                        <ExternalLinkIcon className="size-3 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

    </div>
  );
}
