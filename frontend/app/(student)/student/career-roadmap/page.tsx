"use client";

import { useMemo } from "react";
import {
  CheckIcon,
  CircleIcon,
  LockIcon,
  SparklesIcon,
  CompassIcon,
  ArrowRightIcon,
  ClockIcon,
  LayersIcon,
  CheckCircle2Icon
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useStudent } from "@/hooks/useStudent";
import { cn } from "@/lib/utils";

type StepStatus = "completed" | "current" | "upcoming";

interface RoadmapStep {
  id: number;
  title: string;
  description: string;
  status: StepStatus;
  skills: string[];
  timeframe: string;
}

export default function CareerRoadmapPage() {
  const { student, applications, recommendations, allocations } = useStudent();

  const { roadmap, activeStage, progress } = useMemo(() => {
    const skillsList: string[] = (student?.skills || []).map((s: any) =>
      typeof s === "string" ? s : s?.name || ""
    ).filter(Boolean);
    const hasResume = Boolean(student?.resumeUrl);
    const projectCount = (student as any)?.projects?.length ?? 0;
    const certCount = (student as any)?.certifications?.length ?? 0;
    const hasApps = applications.length > 0;
    const hasAlloc = allocations.some((a: any) => a.status === "Approved");

    const missingFromRecs = Array.from(
      new Set(
        recommendations.flatMap((r: any) => r.missingSkills || []).map((s: string) => s.trim())
      )
    ).slice(0, 5);

    const s1Done = hasResume && skillsList.length >= 3;
    const s2Done = s1Done && skillsList.length >= 6;
    const s3Done = s2Done && projectCount >= 2 && certCount >= 1;
    const s4Done = s3Done && missingFromRecs.length === 0 && hasApps;
    const s5Done = hasAlloc;

    const coreKeywords = new Set(["c", "c++", "java", "python", "javascript", "git", "github", "sql", "mysql", "linux"]);
    const coreSkills = skillsList.filter((s) => coreKeywords.has(s.toLowerCase()));
    const stackSkills = skillsList.filter((s) => !coreKeywords.has(s.toLowerCase()));

    const statusFor = (done: boolean, prevDone: boolean): StepStatus =>
      done ? "completed" : prevDone ? "current" : "upcoming";

    const steps: RoadmapStep[] = [
      {
        id: 1,
        title: "Core Programming & CS Foundations",
        description: s1Done
          ? `Strong foundation verified from your resume (${coreSkills.length || skillsList.length} core languages & tools).`
          : "Upload your PDF resume and build foundations in programming languages, Git, and databases.",
        status: s1Done ? "completed" : "current",
        skills: (coreSkills.length > 0 ? coreSkills : skillsList).slice(0, 6).length > 0
          ? (coreSkills.length > 0 ? coreSkills : skillsList).slice(0, 6)
          : ["C++ / Java", "JavaScript", "SQL", "Git & GitHub"],
        timeframe: s1Done ? "Completed" : "Stage 1 (Active)",
      },
      {
        id: 2,
        title: student?.interests?.[0] ? `${student.interests[0]} Stack` : "Full-Stack & Web Technologies",
        description: s2Done
          ? `Verified ${skillsList.length} total technical skills across ${student?.interests?.join(", ") || "your target domains"}.`
          : "Build proficiency in 6+ frameworks, databases, and tools aligned with your target domain.",
        status: statusFor(s2Done, s1Done),
        skills: (stackSkills.length > 0 ? stackSkills : skillsList).slice(0, 8).length > 0
          ? (stackSkills.length > 0 ? stackSkills : skillsList).slice(0, 8)
          : ["HTML & CSS", "React", "Node.js", "MongoDB"],
        timeframe: s2Done ? "Completed" : s1Done ? "Active Milestone" : "Upcoming",
      },
      {
        id: 3,
        title: "Real-World Projects & Certifications",
        description:
          projectCount > 0 || certCount > 0
            ? `Completed ${projectCount} project(s) and ${certCount} certification(s) on your resume.`
            : "Build 2+ full-stack projects and earn industry certifications (NPTEL, Google, AWS).",
        status: statusFor(s3Done, s2Done),
        skills:
          projectCount > 0 || certCount > 0
            ? [
                ...((student as any)?.projects?.slice(0, 3).map((p: any) => p.title) || []),
                ...((student as any)?.certifications?.slice(0, 3).map((c: any) => c.name) || []),
              ]
            : ["2+ Capstone Projects", "1+ Verified Certification"],
        timeframe: s3Done ? "Completed" : s2Done ? "Active Milestone" : "Upcoming",
      },
      {
        id: 4,
        title: "Next Skills to Master (Target Role Gaps)",
        description:
          missingFromRecs.length > 0
            ? `To unlock top-tier matches, learn these high-demand skills missing from your resume.`
            : "Your resume covers the core stack — focus on system design, testing, and mock assessments.",
        status: statusFor(s4Done, s3Done),
        skills:
          missingFromRecs.length > 0
            ? missingFromRecs
            : ["System Design", "Docker & CI/CD", "Mock Assessments"],
        timeframe: s4Done ? "Completed" : s3Done ? "Active Milestone" : "Upcoming",
      },
      {
        id: 5,
        title: "Corporate Internship & PPO Conversion",
        description: hasAlloc
          ? "Allocation approved! Complete check-ins, mentor reviews, and convert into a full-time offer."
          : `Apply to matched roles (${applications.length} applied so far) and convert internship performance into a full-time offer.`,
        status: statusFor(s5Done, s4Done),
        skills: ["Targeted Applications", "Technical Interviews", "Internship Execution", "Full-Time PPO"],
        timeframe: s5Done ? "Completed" : s4Done ? "Active Milestone" : "Upcoming",
      },
    ];

    const completedCount = steps.filter((s) => s.status === "completed").length;
    const currentIdx = steps.findIndex((s) => s.status === "current");
    const active = currentIdx !== -1 ? currentIdx + 1 : 5;
    const pct = Math.round((completedCount / steps.length) * 100);

    return { roadmap: steps, activeStage: active, progress: pct };
  }, [student, applications, recommendations, allocations]);
  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Career Progression Roadmap"
        description="Structured engineering roadmap tailored to your target roles and current university year."
      />

      {/* Cyber Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent p-6 shadow-xl shadow-primary/5 backdrop-blur-md">
        <div className="absolute -right-10 -top-10 size-48 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary backdrop-blur-md">
              <CompassIcon className="size-3.5 text-primary" />
              <span>Adaptive Engineering Milestone Tracker</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {student?.fullName
                ? `${student.fullName}'s Career Path — ${student.branch || student.interests?.[0] || "Engineering"}`
                : "Personalized Path from Campus to Enterprise"}
            </h2>
            <p className="max-w-2xl text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Dynamically generated from your resume ({student?.skills?.length ?? 0} skills, {(student as any)?.projects?.length ?? 0} projects, {(student as any)?.certifications?.length ?? 0} certifications) and live internship matching progress.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0 sm:flex sm:items-center">
            <div className="rounded-xl border border-primary/30 bg-primary/10 p-3 text-center backdrop-blur-sm">
              <span className="text-xs text-primary block">Active Milestone</span>
              <span className="text-sm font-bold text-foreground">Stage {activeStage} of {roadmap.length}</span>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-center backdrop-blur-sm">
              <span className="text-xs text-emerald-400 block">Overall Mastery</span>
              <span className="text-sm font-bold text-emerald-400">{progress}% Complete</span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Metric Card */}
      <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 space-y-3 shadow-xl">
        <div className="flex items-center justify-between text-xs sm:text-sm">
          <span className="font-bold text-foreground">Curriculum & Industry Readiness Progress</span>
          <span className="font-extrabold text-primary">{progress}% Ready</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-muted/40 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-emerald-400 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
          <span>
            {roadmap.filter((s) => s.status === "completed").length} milestone(s) completed ·{" "}
            {roadmap.filter((s) => s.status === "current").length} active ·{" "}
            {roadmap.filter((s) => s.status === "upcoming").length} upcoming
          </span>
          {student?.graduationYear > 0 && (
            <span className="font-medium text-foreground">Target Graduation: {student.graduationYear}</span>
          )}
        </div>
      </div>

      {/* Cyber Timeline */}
      <div className="relative space-y-0 pl-2">
        {/* Glowing Connector line */}
        <div className="absolute left-7 top-8 bottom-8 w-0.5 bg-gradient-to-b from-emerald-500 via-primary to-border/40" />

        <div className="space-y-5">
          {roadmap.map((step: RoadmapStep) => {
            const isCompleted = step.status === "completed";
            const isCurrent = step.status === "current";

            return (
              <div key={step.id} className="relative flex items-start gap-5">
                {/* Step Node */}
                <div
                  className={cn(
                    "relative z-10 flex size-10 shrink-0 items-center justify-center rounded-2xl font-bold text-xs shadow-md transition-transform",
                    isCompleted
                      ? "bg-emerald-500 text-white shadow-emerald-500/20"
                      : isCurrent
                      ? "bg-primary text-primary-foreground shadow-primary/30 ring-4 ring-primary/20 animate-pulse"
                      : "bg-muted text-muted-foreground border border-border/80"
                  )}
                >
                  {isCompleted ? (
                    <CheckIcon className="size-5" />
                  ) : isCurrent ? (
                    <span className="text-xs font-black">{step.id}</span>
                  ) : (
                    <LockIcon className="size-4" />
                  )}
                </div>

                {/* Step Detail Card */}
                <div
                  className={cn(
                    "flex-1 overflow-hidden rounded-2xl border backdrop-blur-md p-5 transition-all duration-300",
                    isCurrent
                      ? "border-primary/50 bg-card/95 dark:bg-[#0e1322]/95 shadow-xl shadow-primary/5 ring-1 ring-primary/30"
                      : isCompleted
                      ? "border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 hover:border-emerald-500/40"
                      : "border-border/60 bg-card/60 dark:bg-[#0e1322]/60 opacity-80"
                  )}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-base font-bold text-foreground">{step.title}</h3>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                          isCompleted
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                            : isCurrent
                            ? "border-primary/30 bg-primary/10 text-primary"
                            : "border-border/60 bg-muted/40 text-muted-foreground"
                        )}
                      >
                        {isCompleted ? "Completed" : isCurrent ? "Active In Progress" : "Upcoming"}
                      </span>
                    </div>

                    <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <ClockIcon className="size-3 text-primary shrink-0" />
                      {step.timeframe}
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed mb-3.5">
                    {step.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {step.skills.map((skill: string) => (
                      <span
                        key={skill}
                        className={cn(
                          "rounded-lg border px-2.5 py-0.5 text-xs font-medium",
                          isCurrent
                            ? "border-primary/25 bg-primary/10 text-primary font-semibold"
                            : "border-border/60 bg-muted/30 text-muted-foreground"
                        )}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
