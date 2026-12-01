"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  SparklesIcon,
  CheckIcon,
  XIcon,
  Loader2Icon,
} from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ScoreBar, ScoreCircle } from "@/components/common/ScoreBar";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { companyApiService } from "@/services/api/companyApiService";
import { formatDate, formatCGPA } from "@/lib/formatters";
import type { Application } from "@/types/application";

interface PageProps {
  params: Promise<{ id: string }>;
}

interface NormalizedStudent {
  university: string;
  branch: string;
  cgpa: number;
  graduationYear: number | string;
  city: string;
  state: string;
  workMode: string;
  skills: string[];
}

function normalizeStudent(raw: Record<string, unknown> | null | undefined): NormalizedStudent | null {
  if (!raw) return null;
  const edu = Array.isArray(raw.education) && raw.education.length > 0
    ? (raw.education[0] as Record<string, unknown>)
    : null;
  const rawSkills = Array.isArray(raw.skills) ? raw.skills : [];
  const skills = rawSkills
    .map((s) => (typeof s === "string" ? s : String((s as { name?: string })?.name || "")))
    .filter(Boolean);
  const workModes = Array.isArray(raw.preferredWorkModes) ? (raw.preferredWorkModes as string[]) : [];

  return {
    university: String(raw.university || edu?.institution || "N/A"),
    branch: String(raw.branch || edu?.branch || edu?.degree || "N/A"),
    cgpa: Number(raw.cgpa ?? edu?.cgpa ?? 0),
    graduationYear: String(raw.graduationYear || edu?.endYear || "N/A"),
    city: String(raw.city || raw.location || "N/A"),
    state: String(raw.state || ""),
    workMode: String(raw.workMode || workModes[0] || "Flexible"),
    skills,
  };
}

export default function CompanyApplicationDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const [app, setApp] = useState<Application | null>(null);
  const [student, setStudent] = useState<NormalizedStudent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState<"Shortlisted" | "Rejected" | null>(null);
  const [statusError, setStatusError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoading(true);
      try {
        const res = await companyApiService.getApplicationById(id);
        const raw = (res as { data?: Record<string, unknown> })?.data;
        if (!active || !raw) return;
        setApp({
          ...(raw as unknown as Application),
          id: String(raw.id || raw._id || id),
          matchScore: Number(raw.matchScore ?? 0),
          scoreBreakdown: (raw.scoreBreakdown as Application["scoreBreakdown"]) || {
            skillMatch: 0,
            qualification: 0,
            location: 0,
            interest: 0,
            experience: 0,
          },
        });
        setStudent(normalizeStudent(raw.student as Record<string, unknown> | null));
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleDecision(nextStatus: "Shortlisted" | "Rejected") {
    if (!app) return;
    setUpdatingStatus(nextStatus);
    setStatusError("");
    try {
      await companyApiService.updateApplicationStatus(app.id, nextStatus);
      setApp((prev) => (prev ? { ...prev, status: nextStatus } : prev));
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : "Failed to update application status.");
    } finally {
      setUpdatingStatus(null);
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2Icon className="size-4 animate-spin" />
        Loading application...
      </div>
    );
  }

  if (!app) return <EmptyState title="Application not found" />;

  const initials = app.studentName?.slice(0, 2).toUpperCase() || "ST";

  return (
    <div className="space-y-6">
      {/* Back Nav */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => router.back()}
          className="rounded-xl border-border/80 hover:bg-muted/50"
        >
          <ArrowLeftIcon className="size-4" />
        </Button>
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Back to Applications Pipeline
        </span>
      </div>

      {/* Cyber Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent p-6 shadow-xl shadow-primary/5 backdrop-blur-md">
        <div className="absolute -right-10 -top-10 size-48 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/15 border border-primary/30 text-primary font-bold text-lg shrink-0 shadow-md">
              {initials}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                  {app.studentName}
                </h1>
                <StatusBadge status={app.status} />
              </div>
              <p className="text-xs text-muted-foreground">
                Applicant for: <strong className="text-foreground">{app.internshipTitle}</strong> · Submitted on {formatDate(app.appliedAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary">
              <SparklesIcon className="size-3.5" />
              Pre-Screened by InternAI
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Score Breakdown & Candidate Profile */}
        <div className="space-y-6 lg:col-span-2">
          {/* 5-Vector Score Breakdown */}
          <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="text-sm font-bold text-foreground">5-Vector Affinity Breakdown</h3>
              <span className="text-xs text-muted-foreground font-mono">Algorithm Score</span>
            </div>

            <div className="space-y-3 pt-1">
              <ScoreBar label="Skill Match" score={app.scoreBreakdown.skillMatch} />
              <ScoreBar label="Qualification Alignment" score={app.scoreBreakdown.qualification} />
              <ScoreBar label="Location & Domicile" score={app.scoreBreakdown.location} />
              <ScoreBar label="Domain Passion" score={app.scoreBreakdown.interest} />
              <ScoreBar label="Verified Experience" score={app.scoreBreakdown.experience} />
            </div>
          </div>

          {/* Candidate Profile Details */}
          {student && (
            <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 shadow-xl space-y-5">
              <h3 className="text-base font-bold text-foreground">Candidate Academic Profile</h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-border/60 bg-muted/20 p-3">
                  <span className="text-[10px] text-muted-foreground block">University</span>
                  <span className="font-bold text-foreground block truncate mt-0.5">{student.university}</span>
                </div>

                <div className="rounded-xl border border-border/60 bg-muted/20 p-3">
                  <span className="text-[10px] text-muted-foreground block">Engineering Branch</span>
                  <span className="font-bold text-foreground block truncate mt-0.5">{student.branch}</span>
                </div>

                <div className="rounded-xl border border-border/60 bg-muted/20 p-3">
                  <span className="text-[10px] text-muted-foreground block">Verified CGPA</span>
                  <span className="font-bold text-emerald-400 block mt-0.5">{formatCGPA(student.cgpa)} / 10.0</span>
                </div>

                <div className="rounded-xl border border-border/60 bg-muted/20 p-3">
                  <span className="text-[10px] text-muted-foreground block">Graduation Batch</span>
                  <span className="font-bold text-foreground block mt-0.5">Class of {student.graduationYear}</span>
                </div>

                <div className="rounded-xl border border-border/60 bg-muted/20 p-3">
                  <span className="text-[10px] text-muted-foreground block">Location</span>
                  <span className="font-bold text-foreground block truncate mt-0.5">{student.city}, {student.state}</span>
                </div>

                <div className="rounded-xl border border-border/60 bg-muted/20 p-3">
                  <span className="text-[10px] text-muted-foreground block">Work Arrangement</span>
                  <span className="font-bold text-foreground block mt-0.5">{student.workMode}</span>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-border/60">
                <span className="text-xs font-bold text-foreground">Technical Skillset</span>
                <div className="flex flex-wrap gap-1.5">
                  {student.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-lg border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Score Circle & Decision Actions */}
        <div className="space-y-5">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 text-center shadow-xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Candidate Fit Index
            </span>
            <ScoreCircle score={app.matchScore} size="lg" />
            <span className="text-xs font-bold text-emerald-400">
              {app.matchScore >= 80 ? "Top 5% Highly Recommended" : "Eligible Candidate"}
            </span>
          </div>

          <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-5 shadow-xl space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border/60 pb-2">
              Recruiter Decision
            </h4>

            <div className="space-y-2">
              {statusError && (
                <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {statusError}
                </p>
              )}

              <Button
                onClick={() => handleDecision("Shortlisted")}
                disabled={updatingStatus !== null || app.status === "Shortlisted" || app.status === "Allocated"}
                className="w-full gap-2 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md"
              >
                {updatingStatus === "Shortlisted" ? (
                  <Loader2Icon className="size-4 animate-spin" />
                ) : (
                  <CheckIcon className="size-4" />
                )}
                <span>{app.status === "Shortlisted" ? "Shortlisted" : "Shortlist Candidate"}</span>
              </Button>

              <Button
                variant="outline"
                onClick={() => handleDecision("Rejected")}
                disabled={updatingStatus !== null || app.status === "Rejected" || app.status === "Allocated"}
                className="w-full gap-2 rounded-xl font-semibold border-rose-500/30 text-rose-400 hover:bg-rose-500/10"
              >
                {updatingStatus === "Rejected" ? (
                  <Loader2Icon className="size-4 animate-spin" />
                ) : (
                  <XIcon className="size-4" />
                )}
                <span>{app.status === "Rejected" ? "Declined" : "Decline Application"}</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
