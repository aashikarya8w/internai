"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  SparklesIcon,
  UsersIcon,
  CalendarIcon,
  ArrowRightIcon,
  Loader2Icon,
} from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ScoreCircle } from "@/components/common/ScoreBar";
import { EmptyState } from "@/components/common/EmptyState";
import { Button, LinkButton } from "@/components/ui/button";
import { companyApiService } from "@/services/api/companyApiService";
import { formatRelativeTime } from "@/lib/formatters";
import type { Application } from "@/types/application";
import type { Internship } from "@/types/internship";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function InternshipApplicantsPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const [internship, setInternship] = useState<Internship | null>(null);
  const [applicants, setApplicants] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoading(true);
      try {
        const [internRes, appsRes] = await Promise.allSettled([
          companyApiService.getInternshipById(id),
          companyApiService.getApplications({ internshipId: id, limit: 100 }),
        ]);

        if (!active) return;
        if (internRes.status === "fulfilled") {
          const raw = (internRes.value as { data?: Record<string, unknown> })?.data;
          if (raw) {
            setInternship({ ...(raw as unknown as Internship), id: String(raw.id || raw._id || id) });
          }
        }
        if (appsRes.status === "fulfilled") {
          const payload = (appsRes.value as { data?: unknown })?.data;
          const list = Array.isArray(payload)
            ? payload
            : ((payload as { items?: unknown[] })?.items ?? []);
          setApplicants(
            (list as Record<string, unknown>[]).map((a) => ({
              ...(a as unknown as Application),
              id: String(a.id || a._id || ""),
              matchScore: Number(a.matchScore ?? 0),
            }))
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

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
          Back to Listings
        </span>
      </div>

      {/* Cyber Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent p-6 shadow-xl shadow-primary/5 backdrop-blur-md">
        <div className="absolute -right-10 -top-10 size-48 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary backdrop-blur-md">
              <UsersIcon className="size-3.5 text-primary" />
              <span>AI-Ranked Applicant Roster</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {internship ? `${internship.title} Applicants` : "Role Applicants"}
            </h2>
            <p className="max-w-2xl text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Evaluating {applicants.length} candidate applications sorted automatically by skill overlap and holistic suitability.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-400">
              <SparklesIcon className="size-3.5" />
              {applicants.length} Total Submissions
            </span>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex min-h-[30vh] items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2Icon className="size-4 animate-spin" />
          Loading applicants...
        </div>
      ) : applicants.length === 0 ? (
        <EmptyState
          title="No candidates have applied yet"
          description="Applications will appear here dynamically as students apply."
        />
      ) : (
        <div className="space-y-3">
          {[...applicants]
            .sort((a, b) => b.matchScore - a.matchScore)
            .map((app) => {
              const initials = app.studentName?.slice(0, 2).toUpperCase() || "ST";

              return (
                <div
                  key={app.id}
                  className="group relative overflow-hidden rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-5 transition-all duration-300 hover:border-primary/40 hover:shadow-xl"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 border border-primary/25 text-primary font-bold text-sm shrink-0 shadow-sm">
                        {initials}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h4 className="text-base font-bold text-foreground truncate group-hover:text-primary transition-colors">
                            {app.studentName}
                          </h4>
                          <StatusBadge status={app.status} />
                        </div>
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                          <CalendarIcon className="size-3 text-primary/70 shrink-0" />
                          <span>Submitted {formatRelativeTime(app.appliedAt)}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-border/50">
                      <div className="flex items-center gap-2 text-right">
                        <ScoreCircle score={app.matchScore} size="sm" />
                        <div className="text-left hidden sm:block">
                          <span className="text-[10px] text-muted-foreground block">Fit Score</span>
                          <span className="text-xs font-bold text-foreground">{app.matchScore}%</span>
                        </div>
                      </div>

                      <LinkButton
                        href={`/company/applications/${app.id}`}
                        size="sm"
                        className="gap-1.5 rounded-xl font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20"
                      >
                        <span>Review Application</span>
                        <ArrowRightIcon className="size-3.5" />
                      </LinkButton>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
