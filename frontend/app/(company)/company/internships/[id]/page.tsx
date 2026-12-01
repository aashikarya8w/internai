"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  BriefcaseIcon,
  CalendarIcon,
  ClockIcon,
  GraduationCapIcon,
  IndianRupeeIcon,
  Loader2Icon,
  MapPinIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { Button, LinkButton } from "@/components/ui/button";
import { companyApiService } from "@/services/api/companyApiService";
import { formatDate, formatStipendRange } from "@/lib/formatters";
import { ROUTES } from "@/lib/constants";
import type { Internship } from "@/types/internship";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function CompanyInternshipDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const [internship, setInternship] = useState<Internship | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoading(true);
      try {
        const res = await companyApiService.getInternshipById(id);
        const raw = (res as { data?: Record<string, unknown> })?.data;
        if (!active || !raw) return;
        const seats = Number(raw.seats ?? raw.totalSeats ?? 0);
        setInternship({
          ...(raw as unknown as Internship),
          id: String(raw.id || raw._id || id),
          seats,
          availableSeats: Number(raw.availableSeats ?? seats),
          totalApplications: Number(raw.totalApplications ?? 0),
          requiredSkills: Array.isArray(raw.requiredSkills) ? (raw.requiredSkills as string[]) : [],
          eligibleBranches: Array.isArray(raw.eligibleBranches) ? (raw.eligibleBranches as string[]) : [],
        });
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleDelete() {
    if (!internship) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await companyApiService.deleteInternship(internship.id);
      router.push(ROUTES.company.internships);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete internship.");
      setDeleting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2Icon className="size-4 animate-spin" />
        Loading internship listing...
      </div>
    );
  }

  if (!internship) return <EmptyState title="Internship listing not found" />;

  return (
    <div className="space-y-6 max-w-4xl">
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

      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent p-6 shadow-xl shadow-primary/5 backdrop-blur-md">
        <div className="absolute -right-10 -top-10 size-48 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <StatusBadge status={internship.status} />
              <span className="rounded-lg border border-border/70 bg-muted/40 px-2.5 py-0.5 text-xs font-medium text-foreground">
                {internship.workMode}
              </span>
              <span className="rounded-lg border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                {internship.sector}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {internship.title}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {internship.companyName} · {internship.city}, {internship.state}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <LinkButton
              href={`/company/internships/${internship.id}/applicants`}
              size="sm"
              className="gap-1.5 rounded-xl font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20"
            >
              <UsersIcon className="size-3.5" />
              <span>Review Applicants ({internship.totalApplications})</span>
            </LinkButton>

            {internship.status !== "Active" && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleDelete}
                disabled={deleting}
                className="gap-1.5 rounded-xl border-rose-500/30 text-rose-400 hover:bg-rose-500/10"
              >
                {deleting ? <Loader2Icon className="size-3.5 animate-spin" /> : <Trash2Icon className="size-3.5" />}
                <span>{deleting ? "Deleting..." : "Delete"}</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      {deleteError && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
          {deleteError}
        </p>
      )}

      {/* Key Details */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-card/90 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <IndianRupeeIcon className="size-3.5 text-emerald-400" />
            <span>Monthly Stipend</span>
          </div>
          <p className="text-sm font-bold text-foreground">
            {formatStipendRange(internship.stipendMin, internship.stipendMax)}/mo
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/90 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ClockIcon className="size-3.5 text-primary" />
            <span>Duration</span>
          </div>
          <p className="text-sm font-bold text-foreground">{internship.duration}</p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/90 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <UsersIcon className="size-3.5 text-blue-400" />
            <span>Seat Capacity</span>
          </div>
          <p className="text-sm font-bold text-foreground">
            {internship.availableSeats} of {internship.seats} available
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/90 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <GraduationCapIcon className="size-3.5 text-amber-400" />
            <span>Eligibility</span>
          </div>
          <p className="text-sm font-bold text-foreground">
            {internship.qualification} · Min {internship.minimumCGPA} CGPA
          </p>
        </div>
      </div>

      {/* Description & Skills */}
      <div className="rounded-2xl border border-border/80 bg-card/90 p-6 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <BriefcaseIcon className="size-4 text-primary" />
            <span>Role Description</span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
            {internship.description}
          </p>
        </div>

        <div className="space-y-2 border-t border-border/60 pt-4">
          <span className="text-xs font-bold text-foreground block">Required Skills</span>
          <div className="flex flex-wrap gap-2">
            {internship.requiredSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-xl border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 border-t border-border/60 pt-4 text-xs">
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPinIcon className="size-4 text-primary shrink-0" />
            <span>
              Location: <strong className="text-foreground">{internship.city}, {internship.state}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarIcon className="size-4 text-primary shrink-0" />
            <span>
              Duration Window: <strong className="text-foreground">{formatDate(internship.startDate)} – {formatDate(internship.endDate)}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
