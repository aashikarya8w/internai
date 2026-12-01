"use client";

import { useState, useEffect } from "react";
import {
  MapPinIcon,
  GraduationCapIcon,
  BriefcaseIcon,
  LinkIcon,
  ShieldCheckIcon,
  CalendarIcon,
  AwardIcon,
  Building2Icon,
  BookOpenIcon,
  Code2Icon,
  HeartIcon,
  CompassIcon,
  PhoneIcon,
  MailIcon,
  PencilIcon,
  SaveIcon,
  XIcon,
  PlusIcon,
  Trash2Icon,
  Loader2Icon,
  SettingsIcon,
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { useStudent } from "@/hooks/useStudent";
import { EmptyState } from "@/components/common/EmptyState";
import { Button, LinkButton } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROUTES } from "@/lib/constants";
import { initials, formatCGPA } from "@/lib/formatters";
import { studentApiService } from "@/services/api/studentApiService";

export default function StudentProfilePage() {
  const { student, loading, refetch } = useStudent();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    city: "",
    state: "",
    university: "",
    degree: "",
    branch: "",
    cgpa: "",
    graduationYear: "",
    linkedinUrl: "",
    githubUrl: "",
    preferredWorkMode: "Hybrid",
    preferredLocations: "",
    preferredSectors: "",
    interests: "",
    skillsText: "",
  });

  const [educationList, setEducationList] = useState<
    { degree: string; branch: string; institution: string; cgpa: string; percentage: string; period: string }[]
  >([]);
  const [projectsList, setProjectsList] = useState<
    { title: string; description: string; techStack: string }[]
  >([]);
  const [certsList, setCertsList] = useState<
    { name: string; issuer: string; year: string }[]
  >([]);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    if (!student) return;
    setForm({
      fullName: student.fullName || "",
      phone: student.phone || "",
      city: student.city || "",
      state: student.state || "",
      university: student.university || "",
      degree: student.degree || "",
      branch: student.branch || "",
      cgpa: student.cgpa > 0 ? String(student.cgpa) : "",
      graduationYear: student.graduationYear > 0 ? String(student.graduationYear) : "",
      linkedinUrl: student.linkedinUrl || "",
      githubUrl: student.githubUrl || "",
      preferredWorkMode: student.workMode || student.preferredWorkMode || "Hybrid",
      preferredLocations: (student.preferredLocations || []).join(", "),
      preferredSectors: (student.preferredSectors || []).join(", "),
      interests: (student.interests || []).join(", "),
      skillsText: (student.skills || [])
        .map((s: any) => (typeof s === "string" ? s : s?.name || ""))
        .filter(Boolean)
        .join(", "),
    });

    setEducationList(
      (student.education || []).map((e: any) => ({
        degree: e.degree || "",
        branch: e.branch || "",
        institution: e.institution || "",
        cgpa: e.cgpa > 0 ? String(e.cgpa) : "",
        percentage: e.percentage > 0 ? String(e.percentage) : "",
        period:
          e.period ||
          (e.startYear ? `${e.startYear} – ${e.isCurrently ? "Present" : e.endYear || ""}` : ""),
      }))
    );

    setProjectsList(
      ((student as any).projects || []).map((p: any) => ({
        title: p.title || "",
        description: p.description || "",
        techStack: (p.techStack || []).join(", "),
      }))
    );

    setCertsList(
      ((student as any).certifications || []).map((c: any) => ({
        name: c.name || "",
        issuer: c.issuer || "",
        year: c.year > 0 ? String(c.year) : "",
      }))
    );
  }, [student]);

  const handleSaveManual = async () => {
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        fullName: form.fullName.trim() || student?.fullName,
        phone: form.phone.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        university: form.university.trim(),
        degree: form.degree.trim(),
        branch: form.branch.trim(),
        linkedinUrl: form.linkedinUrl.trim(),
        githubUrl: form.githubUrl.trim(),
        preferredWorkMode: form.preferredWorkMode,
        preferredLocations: form.preferredLocations.split(",").map((s) => s.trim()).filter(Boolean),
        preferredSectors: form.preferredSectors.split(",").map((s) => s.trim()).filter(Boolean),
        interests: form.interests.split(",").map((s) => s.trim()).filter(Boolean),
        projects: projectsList
          .filter((p) => p.title.trim())
          .map((p) => ({
            title: p.title.trim(),
            description: p.description.trim(),
            techStack: p.techStack.split(",").map((t) => t.trim()).filter(Boolean),
          })),
        certifications: certsList
          .filter((c) => c.name.trim())
          .map((c) => ({
            name: c.name.trim(),
            issuer: c.issuer.trim(),
            year: parseInt(c.year) || undefined,
          })),
      };
      if (form.cgpa.trim()) payload.cgpa = parseFloat(form.cgpa);
      if (form.graduationYear.trim()) payload.graduationYear = parseInt(form.graduationYear);

      await studentApiService.updateProfile(payload);

      const skillsArray = form.skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => ({ name, level: "Intermediate", yearsOfExperience: 0 }));
      await studentApiService.updateSkills(skillsArray);

      const eduPayload = educationList
        .filter((e) => e.degree.trim() || e.institution.trim())
        .map((e) => ({
          degree: e.degree.trim(),
          branch: e.branch.trim(),
          institution: e.institution.trim(),
          cgpa: e.cgpa.trim() ? parseFloat(e.cgpa) : undefined,
          percentage: e.percentage.trim() ? parseFloat(e.percentage) : undefined,
          period: e.period.trim() || undefined,
          isCurrently: e.period.toLowerCase().includes("present"),
        }));
      await studentApiService.updateEducation(eduPayload);

      if (refetch) await refetch();
      setIsEditing(false);
      showToast("Profile updated successfully!");
    } catch (err: any) {
      showToast(err?.message || "Failed to update profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading && !student) {
    return (
      <div className="flex items-center justify-center h-64 text-sm text-muted-foreground">
        Loading your profile...
      </div>
    );
  }

  if (!student) return <EmptyState title="Profile not found" />;

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 rounded-xl px-5 py-3 text-sm font-semibold shadow-2xl ${
            toast.type === "success" ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <PageHeader
        title="My Student Profile"
        description="Verified national student credentials, academic qualifications, and matching preferences."
      >
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <Button
                size="sm"
                onClick={handleSaveManual}
                disabled={saving}
                className="gap-1.5 rounded-xl font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                {saving ? <Loader2Icon className="size-3.5 animate-spin" /> : <SaveIcon className="size-3.5" />}
                {saving ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsEditing(false)}
                disabled={saving}
                className="gap-1.5 rounded-xl"
              >
                <XIcon className="size-3.5" />
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button
                size="sm"
                onClick={() => setIsEditing(true)}
                className="gap-2 rounded-xl font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20"
              >
                <PencilIcon className="size-3.5" />
                Edit Profile
              </Button>
              <LinkButton
                href={ROUTES.student.settings}
                size="sm"
                variant="outline"
                className="gap-1.5 rounded-xl"
              >
                <SettingsIcon className="size-3.5" />
                Settings
              </LinkButton>
            </>
          )}
        </div>
      </PageHeader>

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent p-6 shadow-xl shadow-primary/5 backdrop-blur-md">
        <div className="absolute -right-10 -top-10 size-48 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary backdrop-blur-md">
              <ShieldCheckIcon className="size-3.5 text-primary" />
              <span>Verified University Talent Twin</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {student.fullName}
              {student.degree
                ? ` · ${student.degree.split(/[;|]/)[0].replace(/\s*(?:CGPA|Since|Percentage).*$/i, "").trim()}`
                : student.branch
                ? ` · ${student.branch.split(/[;|]/)[0].replace(/\s*(?:CGPA|Since|Percentage).*$/i, "").trim()}`
                : ""}
            </h2>
            <p className="max-w-2xl text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Academic credentials, course transcripts, and resume-extracted profile details synchronized in real time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-400">
              <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
              Identity: {student.verificationStatus || "Pending"}
            </span>
          </div>
        </div>
      </div>

      {/* Inline Manual Edit Form */}
      {isEditing && (
        <div className="rounded-2xl border border-primary/40 bg-card/95 dark:bg-[#0e1322]/95 p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <h3 className="text-base font-bold text-foreground">Manual Profile Editor</h3>
            <span className="text-xs text-muted-foreground">Edit any field and click Save Changes</span>
          </div>

          {/* Basic & Academic */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { key: "fullName", label: "Full Name", ph: "Enter your full name" },
              { key: "phone", label: "Phone Number", ph: "Enter 10-digit mobile number" },
              { key: "city", label: "City", ph: "Enter city" },
              { key: "state", label: "State", ph: "Enter state" },
              { key: "university", label: "University / College", ph: "Enter university or college name" },
              { key: "degree", label: "Primary Degree", ph: "Enter degree name" },
              { key: "branch", label: "Branch / Specialization", ph: "Enter branch or specialization" },
              { key: "cgpa", label: "CGPA", ph: "Enter CGPA" },
              { key: "graduationYear", label: "Graduation Year", ph: "Enter graduation year" },
              { key: "linkedinUrl", label: "LinkedIn URL", ph: "Enter LinkedIn profile URL" },
              { key: "githubUrl", label: "GitHub URL", ph: "Enter GitHub profile URL" },
            ].map((f) => (
              <div key={f.key} className="space-y-1">
                <Label className="text-xs font-semibold text-muted-foreground">{f.label}</Label>
                <Input
                  value={(form as any)[f.key]}
                  onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
                  placeholder={f.ph}
                  className="rounded-xl bg-background/60 border-border/70 h-9 text-sm"
                />
              </div>
            ))}
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-muted-foreground">Work Arrangement</Label>
              <select
                value={form.preferredWorkMode}
                onChange={(e) => setForm((p) => ({ ...p, preferredWorkMode: e.target.value }))}
                className="w-full h-9 rounded-xl bg-background/60 border border-border/70 px-3 text-sm text-foreground"
              >
                {["Remote", "Hybrid", "On-site"].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Skills, Interests, Preferences */}
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { key: "skillsText", label: "Technical Skills (comma separated)", ph: "Enter skills (comma separated)" },
              { key: "interests", label: "Core Interests & Domains (comma separated)", ph: "Enter domains (comma separated)" },
              { key: "preferredLocations", label: "Preferred Cities (comma separated)", ph: "Enter preferred cities (comma separated)" },
              { key: "preferredSectors", label: "Preferred Industry Sectors (comma separated)", ph: "Enter sectors (comma separated)" },
            ].map((f) => (
              <div key={f.key} className="space-y-1">
                <Label className="text-xs font-semibold text-muted-foreground">{f.label}</Label>
                <Input
                  value={(form as any)[f.key]}
                  onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
                  placeholder={f.ph}
                  className="rounded-xl bg-background/60 border-border/70 h-9 text-sm"
                />
              </div>
            ))}
          </div>

          {/* Academic Qualifications Editor */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Academic Qualifications</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-xl text-xs"
                onClick={() =>
                  setEducationList((p) => [
                    ...p,
                    { degree: "", branch: "", institution: "", cgpa: "", percentage: "", period: "" },
                  ])
                }
              >
                <PlusIcon className="size-3.5 mr-1" /> Add Qualification
              </Button>
            </div>
            {educationList.map((edu, idx) => (
              <div key={idx} className="rounded-xl border border-border/60 bg-muted/20 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-muted-foreground">Qualification #{idx + 1}</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-rose-400"
                    onClick={() => setEducationList((p) => p.filter((_, i) => i !== idx))}
                  >
                    <Trash2Icon className="size-3.5" />
                  </Button>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Input
                    value={edu.degree}
                    onChange={(e) =>
                      setEducationList((p) => p.map((x, i) => (i === idx ? { ...x, degree: e.target.value } : x)))
                    }
                    placeholder="Enter degree or qualification"
                    className="h-9 text-xs rounded-lg"
                  />
                  <Input
                    value={edu.branch}
                    onChange={(e) =>
                      setEducationList((p) => p.map((x, i) => (i === idx ? { ...x, branch: e.target.value } : x)))
                    }
                    placeholder="Branch (optional)"
                    className="h-9 text-xs rounded-lg"
                  />
                  <Input
                    value={edu.institution}
                    onChange={(e) =>
                      setEducationList((p) => p.map((x, i) => (i === idx ? { ...x, institution: e.target.value } : x)))
                    }
                    placeholder="Institution / School"
                    className="h-9 text-xs rounded-lg"
                  />
                  <Input
                    value={edu.period}
                    onChange={(e) =>
                      setEducationList((p) => p.map((x, i) => (i === idx ? { ...x, period: e.target.value } : x)))
                    }
                    placeholder="Enter period (start – end)"
                    className="h-9 text-xs rounded-lg"
                  />
                  <Input
                    value={edu.cgpa}
                    onChange={(e) =>
                      setEducationList((p) => p.map((x, i) => (i === idx ? { ...x, cgpa: e.target.value } : x)))
                    }
                    placeholder="CGPA (if applicable)"
                    className="h-9 text-xs rounded-lg"
                  />
                  <Input
                    value={edu.percentage}
                    onChange={(e) =>
                      setEducationList((p) => p.map((x, i) => (i === idx ? { ...x, percentage: e.target.value } : x)))
                    }
                    placeholder="Percentage % (if applicable)"
                    className="h-9 text-xs rounded-lg"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Projects Editor */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Projects</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-xl text-xs"
                onClick={() => setProjectsList((p) => [...p, { title: "", description: "", techStack: "" }])}
              >
                <PlusIcon className="size-3.5 mr-1" /> Add Project
              </Button>
            </div>
            {projectsList.map((proj, idx) => (
              <div key={idx} className="rounded-xl border border-border/60 bg-muted/20 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-muted-foreground">Project #{idx + 1}</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-rose-400"
                    onClick={() => setProjectsList((p) => p.filter((_, i) => i !== idx))}
                  >
                    <Trash2Icon className="size-3.5" />
                  </Button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={proj.title}
                    onChange={(e) =>
                      setProjectsList((p) => p.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))
                    }
                    placeholder="Project Title"
                    className="h-9 text-xs rounded-lg"
                  />
                  <Input
                    value={proj.techStack}
                    onChange={(e) =>
                      setProjectsList((p) => p.map((x, i) => (i === idx ? { ...x, techStack: e.target.value } : x)))
                    }
                    placeholder="Tech Stack (comma separated)"
                    className="h-9 text-xs rounded-lg"
                  />
                </div>
                <Input
                  value={proj.description}
                  onChange={(e) =>
                    setProjectsList((p) => p.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))
                  }
                  placeholder="Short description"
                  className="h-9 text-xs rounded-lg"
                />
              </div>
            ))}
          </div>

          {/* Certifications Editor */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Certifications</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-xl text-xs"
                onClick={() => setCertsList((p) => [...p, { name: "", issuer: "", year: "" }])}
              >
                <PlusIcon className="size-3.5 mr-1" /> Add Certification
              </Button>
            </div>
            {certsList.map((cert, idx) => (
              <div key={idx} className="rounded-xl border border-border/60 bg-muted/20 p-4 flex flex-wrap gap-2 items-center">
                <Input
                  value={cert.name}
                  onChange={(e) =>
                    setCertsList((p) => p.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
                  }
                  placeholder="Certificate Name"
                  className="h-9 text-xs rounded-lg flex-1 min-w-[180px]"
                />
                <Input
                  value={cert.issuer}
                  onChange={(e) =>
                    setCertsList((p) => p.map((x, i) => (i === idx ? { ...x, issuer: e.target.value } : x)))
                  }
                  placeholder="Issuer"
                  className="h-9 text-xs rounded-lg w-40"
                />
                <Input
                  value={cert.year}
                  onChange={(e) =>
                    setCertsList((p) => p.map((x, i) => (i === idx ? { ...x, year: e.target.value } : x)))
                  }
                  placeholder="Year"
                  className="h-9 text-xs rounded-lg w-24"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-8 px-2 text-rose-400"
                  onClick={() => setCertsList((p) => p.filter((_, i) => i !== idx))}
                >
                  <Trash2Icon className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-border/60">
            <Button
              onClick={handleSaveManual}
              disabled={saving}
              className="gap-2 rounded-xl font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              {saving ? <Loader2Icon className="size-4 animate-spin" /> : <SaveIcon className="size-4" />}
              {saving ? "Saving..." : "Save All Changes"}
            </Button>
            <Button variant="outline" onClick={() => setIsEditing(false)} disabled={saving} className="rounded-xl">
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column — Identity Card & Profile Health */}
        <div className="space-y-5">
          <div className="relative overflow-hidden rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 text-center shadow-xl">
            <div className="absolute -top-12 -left-12 size-28 rounded-full bg-primary/15 blur-xl pointer-events-none" />

            {/* Avatar */}
            <div className="relative mx-auto size-24 mb-4">
              <div className="size-full rounded-2xl bg-gradient-to-tr from-primary to-emerald-400 p-0.5 shadow-lg shadow-primary/20">
                <div className="size-full rounded-2xl bg-card dark:bg-[#0e1322] flex items-center justify-center">
                  <span className="text-2xl font-extrabold text-foreground">
                    {initials(student.fullName)}
                  </span>
                </div>
              </div>
              <span className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full bg-emerald-500 text-white text-xs border-2 border-background shadow">
                ✓
              </span>
            </div>

            <h3 className="text-lg font-bold text-foreground">{student.fullName}</h3>
            <p className="text-xs text-muted-foreground flex items-center justify-center gap-1.5 mt-1">
              <MailIcon className="size-3.5 text-primary/70" />
              <span>{student.email}</span>
            </p>
            <p className="text-xs text-muted-foreground flex items-center justify-center gap-1.5 mt-1">
              <PhoneIcon className="size-3.5 text-primary/70" />
              <span>{student.phone || "Phone not added"}</span>
            </p>

            <div className="mt-3 flex justify-center">
              <StatusBadge status={student.verificationStatus || "Pending"} />
            </div>

            <div className="my-5 h-px bg-border/60" />

            <div className="space-y-3 text-left text-xs">
              <div className="flex items-center gap-2.5 rounded-xl border border-border/50 bg-muted/20 p-2.5">
                <MapPinIcon className="size-4 text-primary shrink-0" />
                <span className="text-foreground font-medium">
                  {[student.city, student.state].filter(Boolean).join(", ") || "Location not added"}
                </span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-border/50 bg-muted/20 p-2.5">
                <GraduationCapIcon className="size-4 text-primary shrink-0" />
                <span className="text-foreground font-medium truncate">
                  {[
                    student.degree?.split(/[;|]/)[0].replace(/\s*(?:CGPA|Since|Percentage).*$/i, "").trim(),
                    student.branch?.split(/[;|]/)[0].replace(/\s*(?:CGPA|Since|Percentage).*$/i, "").trim(),
                  ]
                    .filter(Boolean)
                    .join(" — ") || "Degree not added"}
                </span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-border/50 bg-muted/20 p-2.5">
                <CalendarIcon className="size-4 text-primary shrink-0" />
                <span className="text-foreground font-medium">
                  {student.graduationYear > 0 ? `Graduation Class of ${student.graduationYear}` : "Graduation year not set"}
                </span>
              </div>
            </div>

            {(student.linkedinUrl || student.githubUrl) && (
              <>
                <div className="my-5 h-px bg-border/60" />
                <div className="flex items-center justify-center gap-3">
                  {student.linkedinUrl && (
                    <a
                      href={student.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-muted/30 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-muted/60 transition-colors"
                    >
                      <LinkIcon className="size-3" /> LinkedIn
                    </a>
                  )}
                  {student.githubUrl && (
                    <a
                      href={student.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-muted/30 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-muted/60 transition-colors"
                    >
                      <LinkIcon className="size-3" /> GitHub
                    </a>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Profile Health Gauge */}
          <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-foreground">Profile Completeness</span>
              <span className="font-extrabold text-primary">{student.profileCompletion}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-muted/40 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-emerald-400 transition-all duration-500"
                style={{ width: `${student.profileCompletion}%` }}
              />
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              A 100% complete profile improves AI recommendation accuracy and priority consideration by 35%.
            </p>
          </div>
        </div>

        {/* Right Column — Details & Academic Qualifications */}
        <div className="space-y-5 lg:col-span-2">
          {/* Academic Qualifications */}
          <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6">
            <div className="flex items-center gap-2 mb-5">
              <GraduationCapIcon className="size-4 text-amber-400" />
              <h3 className="text-base font-bold text-foreground">Academic Qualifications</h3>
            </div>
            <div className="divide-y divide-border/50">
              {student.education.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">No education records yet. Upload your resume or click Edit Profile to add.</p>
              ) : (
                student.education.map((edu: any, idx: number) => {
                  const cleanDegree = (edu.degree || "Degree not specified")
                    .split(/[;|]/)[0]
                    .replace(/\s*(?:CGPA|Since|Percentage).*$/i, "")
                    .trim();
                  const cleanBranch = (edu.branch || "")
                    .split(/[;|]/)[0]
                    .replace(/\s*(?:CGPA|Since|Percentage).*$/i, "")
                    .trim();
                  const isSchool = /intermediate|matriculation|class\s*x|12th|10th/i.test(cleanDegree);
                  const IconComp = isSchool ? BookOpenIcon : Building2Icon;
                  const periodText =
                    edu.period ||
                    (edu.startYear
                      ? `${edu.startYear} – ${edu.isCurrently ? "Present" : edu.endYear || ""}`
                      : "");

                  return (
                    <div
                      key={edu.id || idx}
                      className="flex items-start gap-4 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-muted/30 text-muted-foreground mt-0.5">
                        <IconComp className="size-4" />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <h4 className="text-sm font-bold text-foreground">{cleanDegree}</h4>
                        {cleanBranch && (
                          <p className="text-xs font-medium text-foreground/90">{cleanBranch}</p>
                        )}
                        {edu.institution && (
                          <p className="text-xs text-muted-foreground">{edu.institution}</p>
                        )}
                        {periodText && (
                          <p className="text-[11px] text-muted-foreground/80">{periodText}</p>
                        )}

                        <div className="pt-1 flex flex-wrap gap-2">
                          {edu.cgpa > 0 && (
                            <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                              CGPA: {formatCGPA(edu.cgpa)} / 10
                            </span>
                          )}
                          {edu.percentage > 0 && (
                            <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                              Percentage: {edu.percentage}%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Skills */}
          <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6">
            <div className="flex items-center gap-2 mb-3">
              <Code2Icon className="size-4 text-primary" />
              <h3 className="text-base font-bold text-foreground">Verified Technical Skillsets</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {student.skills.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">No skills added yet.</p>
              ) : (
                student.skills.map((skill: any, idx: number) => {
                  const label = typeof skill === "string" ? skill : skill?.name || "";
                  return (
                    <span
                      key={label || idx}
                      className="rounded-xl border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
                    >
                      {label}
                    </span>
                  );
                })
              )}
            </div>
          </div>

          {/* Interests & Domains */}
          <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6">
            <div className="flex items-center gap-2 mb-3">
              <HeartIcon className="size-4 text-rose-400" />
              <h3 className="text-base font-bold text-foreground">Core Interests & Domains</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {student.interests.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">No interests added yet.</p>
              ) : (
                student.interests.map((interest: any) => (
                  <span
                    key={interest}
                    className="rounded-xl border border-border/70 bg-muted/40 px-3 py-1 text-xs font-medium text-foreground/90"
                  >
                    {interest}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Preferences */}
          <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6">
            <div className="flex items-center gap-2 mb-4">
              <CompassIcon className="size-4 text-blue-400" />
              <h3 className="text-base font-bold text-foreground">Internship Matching Preferences</h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 text-xs">
              <div className="rounded-xl border border-border/60 bg-muted/20 p-3.5 space-y-2">
                <span className="font-semibold text-muted-foreground uppercase tracking-wider text-[10px] block">
                  Preferred Cities
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {student.preferredLocations.length === 0 ? (
                    <span className="text-xs text-muted-foreground italic">Not specified</span>
                  ) : (
                    student.preferredLocations.map((loc: any) => (
                      <span
                        key={loc}
                        className="rounded-lg border border-border/60 bg-card px-2 py-0.5 text-xs font-medium text-foreground"
                      >
                        {loc}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-border/60 bg-muted/20 p-3.5 space-y-2">
                <span className="font-semibold text-muted-foreground uppercase tracking-wider text-[10px] block">
                  Preferred Industry Sectors
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {student.preferredSectors.length === 0 ? (
                    <span className="text-xs text-muted-foreground italic">Not specified</span>
                  ) : (
                    student.preferredSectors.map((sec: any) => (
                      <span
                        key={sec}
                        className="rounded-lg border border-border/60 bg-card px-2 py-0.5 text-xs font-medium text-foreground"
                      >
                        {sec}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-border/60 bg-muted/20 p-3.5 sm:col-span-2 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-muted-foreground uppercase tracking-wider text-[10px] block">
                    Work Arrangement Preference
                  </span>
                  <span className="text-sm font-bold text-foreground mt-0.5 block">{student.workMode}</span>
                </div>
                <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  Flexible
                </span>
              </div>
            </div>
          </div>

          {/* Projects */}
          {(student as any).projects && (student as any).projects.length > 0 && (
            <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Code2Icon className="size-4 text-purple-400" />
                  <h3 className="text-base font-bold text-foreground">Projects</h3>
                </div>
                <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                  {(student as any).projects.length} {(student as any).projects.length === 1 ? "Project" : "Projects"}
                </span>
              </div>
              <div className="space-y-4">
                {(student as any).projects.map((proj: any, idx: number) => (
                  <div key={proj._id || idx} className="rounded-xl border border-border/60 bg-muted/20 p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="text-sm font-bold text-foreground">{proj.title}</h4>
                      {proj.period && (
                        <span className="text-xs text-muted-foreground shrink-0 font-medium">{proj.period}</span>
                      )}
                    </div>

                    {proj.description && (
                      <p className="text-xs text-muted-foreground leading-relaxed">{proj.description}</p>
                    )}

                    {proj.features && proj.features.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-bold text-foreground/90">Key Features</p>
                        <ul className="space-y-1 pl-4 list-disc text-xs text-muted-foreground">
                          {proj.features.map((feat: string, fIdx: number) => (
                            <li key={fIdx}>{feat}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {proj.techStack && proj.techStack.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {proj.techStack.map((tech: string, tIdx: number) => (
                          <span key={tIdx} className="rounded-md border border-border/70 bg-card/80 px-2.5 py-0.5 text-[11px] font-medium text-foreground/90">
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                    {proj.url && (
                      <div className="pt-1">
                        <a
                          href={proj.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                        >
                          <LinkIcon className="size-3.5" />
                          <span>GitHub Repository ↗</span>
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {(student as any).certifications && (student as any).certifications.length > 0 && (
            <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6">
              <div className="flex items-center gap-2 mb-4">
                <AwardIcon className="size-4 text-amber-400" />
                <h3 className="text-base font-bold text-foreground">Certifications</h3>
              </div>
              <div className="space-y-3">
                {(student as any).certifications.map((cert: any, idx: number) => (
                  <div key={cert._id || idx} className="rounded-xl border border-border/60 bg-muted/20 p-4 flex items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-foreground">{cert.name}</h4>
                      {(cert.issuer || cert.year) && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {[cert.issuer, cert.year].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Previous Internships */}
          {student.previousInternships && student.previousInternships.length > 0 && (
            <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6">
              <div className="flex items-center gap-2 mb-4">
                <BriefcaseIcon className="size-4 text-emerald-400" />
                <h3 className="text-base font-bold text-foreground">Verified Prior Internships</h3>
              </div>
              <div className="space-y-3">
                {student.previousInternships.map((exp: any) => (
                  <div key={exp.id} className="rounded-xl border border-border/60 bg-muted/20 p-4 space-y-1.5">
                    <h4 className="text-sm font-bold text-foreground">{exp.role}</h4>
                    <p className="text-xs text-muted-foreground">
                      {exp.company} · {exp.duration} · {exp.year}
                    </p>
                    {exp.description && (
                      <p className="text-xs text-muted-foreground/90 mt-1 leading-relaxed">
                        {exp.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
