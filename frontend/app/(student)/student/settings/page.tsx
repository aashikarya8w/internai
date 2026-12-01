"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  SettingsIcon, ShieldCheckIcon, UserIcon, KeyRoundIcon,
  BellRingIcon, AlertTriangleIcon, SaveIcon, LogOutIcon,
  UploadIcon, Loader2Icon, PlusIcon, Trash2Icon,
  GraduationCapIcon, Code2Icon, AwardIcon, BriefcaseIcon,
  CheckCircleIcon, SparklesIcon
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useStudent } from "@/hooks/useStudent";
import { useAuth } from "@/hooks/useAuth";
import { studentApiService } from "@/services/api/studentApiService";
import { authApiService } from "@/services/api/authApiService";

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface EducationEntry {
  degree: string; branch: string; institution: string;
  cgpa: string; startYear: string; endYear: string; isCurrently: boolean;
}
interface SkillEntry {
  name: string; level: "Beginner" | "Intermediate" | "Advanced" | "Expert"; yearsOfExperience: string;
}
interface CertEntry { name: string; issuer: string; year: string; url: string; }
interface ProjectEntry { title: string; description: string; techStack: string; url: string; }

const emptyEdu   = (): EducationEntry => ({ degree:"", branch:"", institution:"", cgpa:"", startYear:"", endYear:"", isCurrently:false });
const emptyCert  = (): CertEntry      => ({ name:"", issuer:"", year:"", url:"" });
const emptyProj  = (): ProjectEntry   => ({ title:"", description:"", techStack:"", url:"" });
const emptySkill = (): SkillEntry     => ({ name:"", level:"Intermediate", yearsOfExperience:"" });

export default function StudentSettingsPage() {
  const { student, refetch } = useStudent() as any;
  const { user, signOut } = useAuth() as any;
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* ── Form state ── */
  const [form, setForm] = useState({
    fullName:"", phone:"", city:"", state:"", pincode:"",
    dateOfBirth:"", gender:"",
    university:"", branch:"", degree:"", cgpa:"", graduationYear:"",
    linkedinUrl:"", githubUrl:"",
    preferredWorkMode:"Hybrid",
    preferredLocations:"", preferredSectors:"", interests:"",
  });
  const [education,     setEducation]     = useState<EducationEntry[]>([]);
  const [skills,        setSkills]        = useState<SkillEntry[]>([]);
  const [certifications,setCertifications]= useState<CertEntry[]>([]);
  const [projects,      setProjects]      = useState<ProjectEntry[]>([]);

  /* ── Password state ── */
  const [passwords, setPasswords] = useState({ current:"", next:"", confirm:"" });

  /* ── Notification prefs ── */
  const notifPrefsKey = `internai_notif_prefs_${user?.id || "guest"}`;
  const [notifications, setNotifications] = useState({
    applications:true, recommendations:true, allocations:true, system:false,
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(notifPrefsKey);
      if (raw) setNotifications(JSON.parse(raw));
    } catch {}
  }, [notifPrefsKey]);

  const toggleNotifPref = (key: keyof typeof notifications, val: boolean) => {
    setNotifications((prev) => {
      const updated = { ...prev, [key]: val };
      try {
        localStorage.setItem(notifPrefsKey, JSON.stringify(updated));
      } catch {}
      return updated;
    });
    showToast("Notification preference saved!");
  };

  /* ── UI state ── */
  const [saving,       setSaving]       = useState(false);
  const [savingPw,     setSavingPw]     = useState(false);
  const [uploading,    setUploading]    = useState(false);
  const [toast,        setToast]        = useState<{ msg:string; type:"success"|"error" }|null>(null);
  const [uploadMsg,    setUploadMsg]    = useState("");

  const showToast = (msg:string, type:"success"|"error"="success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  /* ── Seed form from student data ── */
  useEffect(() => {
    if (!student) return;
    setForm({
      fullName:          student.fullName          || "",
      phone:             student.phone             || "",
      city:              student.city              || "",
      state:             student.state             || "",
      pincode:           student.pincode           || "",
      dateOfBirth:       student.dateOfBirth       || "",
      gender:            student.gender            || "",
      university:        student.university        || "",
      branch:            student.branch            || "",
      degree:            student.degree            || "",
      cgpa:              student.cgpa > 0 ? String(student.cgpa) : "",
      graduationYear:    student.graduationYear > 0 ? String(student.graduationYear) : "",
      linkedinUrl:       student.linkedinUrl       || "",
      githubUrl:         student.githubUrl         || "",
      preferredWorkMode: student.preferredWorkMode || "Hybrid",
      preferredLocations:(student.preferredLocations||[]).join(", "),
      preferredSectors:  (student.preferredSectors||[]).join(", "),
      interests:         (student.interests||[]).join(", "),
    });

    if (student.education?.length > 0) {
      setEducation(student.education.map((e: any) => ({
        degree:      e.degree      || "",
        branch:      e.branch      || "",
        institution: e.institution || "",
        cgpa:        e.cgpa > 0 ? String(e.cgpa) : "",
        startYear:   e.startYear > 0 ? String(e.startYear) : "",
        endYear:     e.endYear  > 0 ? String(e.endYear)  : "",
        isCurrently: e.isCurrently || false,
      })));
    }
    const rawSkills = student.skillDetails ?? student.skills;
    if (rawSkills?.length > 0) {
      setSkills(rawSkills.map((s: any) =>
        typeof s === "string"
          ? { name: s, level: "Intermediate", yearsOfExperience: "" }
          : {
              name:              s.name  || "",
              level:             s.level || "Intermediate",
              yearsOfExperience: s.yearsOfExperience > 0 ? String(s.yearsOfExperience) : "",
            }
      ));
    }
    if (student.certifications?.length > 0) {
      setCertifications(student.certifications.map((c: any) => ({
        name:   c.name   || "",
        issuer: c.issuer || "",
        year:   c.year > 0 ? String(c.year) : "",
        url:    c.url   || "",
      })));
    }
    if (student.projects?.length > 0) {
      setProjects(student.projects.map((p: any) => ({
        title:       p.title       || "",
        description: p.description || "",
        techStack:   (p.techStack||[]).join(", "),
        url:         p.url         || "",
      })));
    }
  }, [student]);

  /* ── Resume upload → auto-fill ── */
  const handleResumeUpload = useCallback(async (file: File) => {
    if (!file) return;
    setUploading(true);
    setUploadMsg("Uploading & parsing resume...");
    try {
      const res = await studentApiService.uploadResume(file) as any;
      const parsed = res?.data?.parsed;
      if (!parsed) { showToast("Resume uploaded but no data extracted.", "error"); return; }

      setUploadMsg("Auto-filling your profile from resume...");

      // Auto-fill basic info (only if not already filled)
      setForm(prev => ({
        ...prev,
        phone:      parsed.phone?.trim()          || prev.phone,
        university: parsed.education?.[0]?.institution?.trim() || prev.university,
        branch:     parsed.education?.[0]?.branch?.trim()      || prev.branch,
        degree:     parsed.education?.[0]?.degree?.trim()      || prev.degree,
        cgpa:       (parsed.education?.[0]?.cgpa && parsed.education[0].cgpa > 0)
                      ? String(parsed.education[0].cgpa) : prev.cgpa,
      }));

      // Auto-fill education
      if (parsed.education?.length > 0) {
        setEducation(parsed.education.map((e: any) => {
          const startYr = parseInt(e.year?.split(/[-–]/)[0] || "") || 0;
          const endYr   = parseInt(e.year?.split(/[-–]/)[1] || "") || 0;
          return {
            degree:      e.degree?.trim()      || "",
            branch:      e.branch?.trim()      || "",
            institution: e.institution?.trim() || "",
            cgpa:        e.cgpa > 0 ? String(e.cgpa) : "",
            startYear:   startYr > 1990 ? String(startYr) : "",
            endYear:     endYr   > 1990 ? String(endYr)   : "",
            isCurrently: !e.year || e.year.toLowerCase().includes("present"),
          };
        }));
      }

      // Auto-fill skills
      if (parsed.skills?.length > 0) {
        setSkills(parsed.skills.map((name: string) => ({
          name, level:"Intermediate" as const, yearsOfExperience:"",
        })));
      }

      // Auto-fill certifications
      if (parsed.certifications?.length > 0) {
        const valid = parsed.certifications.filter((c: any) => c.title?.trim().length > 2);
        if (valid.length > 0) {
          setCertifications(valid.map((c: any) => {
            const yr = parseInt(c.year || "") || 0;
            return {
              name:   c.title?.trim()  || "",
              issuer: c.issuer?.trim() || "",
              year:   yr > 2000 ? String(yr) : "",
              url:    "",
            };
          }));
        }
      }

      // Auto-fill projects
      if (parsed.projects?.length > 0) {
        const valid = parsed.projects.filter((p: any) => p.title?.trim());
        if (valid.length > 0) {
          setProjects(valid.map((p: any) => ({
            title:       p.title?.trim()       || "",
            description: p.description?.trim() || "",
            techStack:   (p.technologies||[]).join(", "),
            url:         "",
          })));
        }
      }

      showToast(`✓ Resume parsed! ${parsed.skills?.length || 0} skills, ${parsed.education?.length || 0} education, ${parsed.projects?.length || 0} projects detected.`);
      if (refetch) refetch();
    } catch (err: any) {
      showToast(err?.message || "Resume upload failed.", "error");
    } finally {
      setUploading(false);
      setUploadMsg("");
    }
  }, [refetch]);

  /* ── Save profile ── */
  const handleSave = async () => {
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        fullName:          form.fullName         || undefined,
        phone:             form.phone            || undefined,
        city:              form.city             || undefined,
        state:             form.state            || undefined,
        pincode:           form.pincode          || undefined,
        dateOfBirth:       form.dateOfBirth      || undefined,
        gender:            form.gender           || undefined,
        university:        form.university       || undefined,
        branch:            form.branch           || undefined,
        degree:            form.degree           || undefined,
        cgpa:              form.cgpa             ? parseFloat(form.cgpa) : undefined,
        graduationYear:    form.graduationYear   ? parseInt(form.graduationYear) : undefined,
        linkedinUrl:       form.linkedinUrl      || "",
        githubUrl:         form.githubUrl        || "",
        preferredWorkMode: form.preferredWorkMode,
        preferredLocations: form.preferredLocations
          ? form.preferredLocations.split(",").map(s => s.trim()).filter(Boolean)
          : [],
        preferredSectors:   form.preferredSectors
          ? form.preferredSectors.split(",").map(s => s.trim()).filter(Boolean)
          : [],
        interests:          form.interests
          ? form.interests.split(",").map(s => s.trim()).filter(Boolean)
          : [],
      };
      // Remove undefined keys
      Object.keys(payload).forEach(k => payload[k] === undefined && delete payload[k]);
      await studentApiService.updateProfile(payload);

      // Save education
      const validEdu = education
        .filter(e => e.degree || e.institution)
        .map(e => ({
          degree:      e.degree,
          branch:      e.branch,
          institution: e.institution,
          cgpa:        parseFloat(e.cgpa) || 0,
          startYear:   parseInt(e.startYear) || new Date().getFullYear() - 3,
          endYear:     e.isCurrently ? undefined : (parseInt(e.endYear) || undefined),
          isCurrently: e.isCurrently,
        }));
      if (validEdu.length > 0) await studentApiService.updateEducation(validEdu);

      // Save skills
      const validSkills = skills
        .filter(s => s.name.trim())
        .map(s => ({
          name:              s.name.trim(),
          level:             s.level,
          yearsOfExperience: parseFloat(s.yearsOfExperience) || 0,
        }));
      if (validSkills.length > 0) await studentApiService.updateSkills(validSkills);

      // Save certifications & projects via updateProfile
      const extraPayload: Record<string, unknown> = {};
      const validCerts = certifications
        .filter(c => c.name.trim())
        .map(c => ({
          name:   c.name.trim(),
          issuer: c.issuer.trim() || "Unknown",
          year:   parseInt(c.year) || new Date().getFullYear(),
          url:    c.url || undefined,
        }));
      if (validCerts.length > 0) extraPayload.certifications = validCerts;

      const validProjects = projects
        .filter(p => p.title.trim())
        .map(p => ({
          title:       p.title.trim(),
          description: p.description.trim() || "",
          techStack:   p.techStack ? p.techStack.split(",").map((t: string) => t.trim()).filter(Boolean) : [],
          url:         p.url || undefined,
        }));
      if (validProjects.length > 0) extraPayload.projects = validProjects;

      if (Object.keys(extraPayload).length > 0) {
        await studentApiService.updateProfile(extraPayload);
      }

      showToast("Profile saved successfully!");
      if (refetch) refetch();
    } catch (err: any) {
      showToast(err?.message || "Failed to save profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  /* ── Change password ── */
  const handleChangePassword = async () => {
    if (!passwords.current || !passwords.next) return showToast("Fill all password fields.", "error");
    if (passwords.next !== passwords.confirm)  return showToast("Passwords do not match.", "error");
    setSavingPw(true);
    try {
      await authApiService.changePassword(passwords.current, passwords.next);
      setPasswords({ current:"", next:"", confirm:"" });
      showToast("Password updated!");
    } catch (err: any) {
      showToast(err?.message || "Failed to change password.", "error");
    } finally { setSavingPw(false); }
  };

  if (!student) return <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">Loading profile...</div>;

  /* ─────────── RENDER ─────────── */
  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Profile & Settings"
        description="Edit your profile, upload resume to auto-fill data, change password, and manage preferences."
      />

      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 rounded-xl px-5 py-3 text-sm font-semibold shadow-2xl transition-all
          ${toast.type === "success" ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"}`}>
          {toast.msg}
        </div>
      )}

      {/* ── Hero Banner ── */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent p-6 shadow-xl backdrop-blur-md">
        <div className="absolute -right-10 -top-10 size-48 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <ShieldCheckIcon className="size-3.5 text-primary" />
              <span>Profile & Account Management</span>
            </div>
            <h2 className="text-xl font-bold text-foreground">{student.fullName}</h2>
            <p className="text-xs text-muted-foreground">{student.email} · {student.university || "University not set"}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Profile Completion</p>
              <p className="text-2xl font-black text-primary">{student.profileCompletion || 0}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Resume Upload (Auto-Fill) ── */}
      <div className="rounded-2xl border border-primary/30 bg-primary/5 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <SparklesIcon className="size-4 text-primary" />
          <h3 className="text-sm font-bold text-foreground">Resume Upload — Auto-fill Profile</h3>
          <span className="ml-auto text-[11px] text-muted-foreground bg-muted/40 px-2 py-0.5 rounded-full">PDF supported</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Upload your resume and all fields (Education, Skills, Projects, Certifications) will be automatically filled.
          You can then manually edit any field before saving.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) handleResumeUpload(f); e.target.value=""; }}
        />
        <div className="flex items-center gap-3 flex-wrap">
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="gap-2 rounded-xl bg-primary text-primary-foreground font-semibold"
          >
            {uploading ? <Loader2Icon className="size-4 animate-spin" /> : <UploadIcon className="size-4" />}
            {uploading ? "Processing..." : "Upload Resume (PDF)"}
          </Button>
          {student.resumeUrl && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
              <CheckCircleIcon className="size-3.5" /> Resume on file
            </span>
          )}
          {uploadMsg && <span className="text-xs text-primary animate-pulse">{uploadMsg}</span>}
        </div>
      </div>

      {/* ── Personal Info ── */}
      <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <UserIcon className="size-4 text-primary" />
          <h3 className="text-sm font-bold text-foreground">Personal Information</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { id:"fullName",    label:"Full Name",         placeholder:"Your full name" },
            { id:"phone",       label:"Phone Number",      placeholder:"Enter 10-digit mobile number" },
            { id:"dateOfBirth", label:"Date of Birth",     placeholder:"YYYY-MM-DD" },
            { id:"city",        label:"Current City",      placeholder:"Enter city" },
            { id:"state",       label:"State",             placeholder:"Enter state" },
            { id:"pincode",     label:"Pincode",           placeholder:"Enter 6-digit pincode" },
            { id:"linkedinUrl", label:"LinkedIn URL",      placeholder:"Enter LinkedIn profile URL" },
            { id:"githubUrl",   label:"GitHub URL",        placeholder:"Enter GitHub profile URL" },
          ].map(f => (
            <div key={f.id} className="space-y-1.5">
              <Label htmlFor={f.id} className="text-xs font-semibold text-muted-foreground">{f.label}</Label>
              <Input
                id={f.id}
                value={(form as any)[f.id]}
                onChange={e => setForm(p => ({ ...p, [f.id]: e.target.value }))}
                placeholder={f.placeholder}
                className="rounded-xl bg-background/50 border-border/70"
              />
            </div>
          ))}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">Gender</Label>
            <select
              value={form.gender}
              onChange={e => setForm(p => ({ ...p, gender: e.target.value }))}
              className="w-full rounded-xl bg-background/50 border border-border/70 px-3 py-2 text-sm text-foreground"
            >
              <option value="">Select gender</option>
              {["Male","Female","Other","Prefer not to say"].map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">Work Mode Preference</Label>
            <select
              value={form.preferredWorkMode}
              onChange={e => setForm(p => ({ ...p, preferredWorkMode: e.target.value }))}
              className="w-full rounded-xl bg-background/50 border border-border/70 px-3 py-2 text-sm text-foreground"
            >
              {["Remote","Hybrid","On-site"].map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { id:"preferredLocations", label:"Preferred Cities (comma separated)", placeholder:"Enter preferred cities (comma separated)" },
            { id:"preferredSectors",   label:"Preferred Sectors (comma separated)", placeholder:"IT, Finance, Healthcare" },
            { id:"interests",          label:"Interests (comma separated)",         placeholder:"AI, Web Dev, Data Science" },
          ].map(f => (
            <div key={f.id} className="space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground">{f.label}</Label>
              <Input
                value={(form as any)[f.id]}
                onChange={e => setForm(p => ({ ...p, [f.id]: e.target.value }))}
                placeholder={f.placeholder}
                className="rounded-xl bg-background/50 border-border/70"
              />
            </div>
          ))}
        </div>
      </div>

      {/* ── Academic Info ── */}
      <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <GraduationCapIcon className="size-4 text-primary" />
          <h3 className="text-sm font-bold text-foreground">Academic Information</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { id:"university",     label:"University/College",   placeholder:"Enter university or college name" },
            { id:"degree",         label:"Degree",               placeholder:"Enter degree name" },
            { id:"branch",         label:"Branch/Stream",        placeholder:"Enter branch or stream" },
            { id:"cgpa",           label:"Current CGPA",         placeholder:"Enter CGPA" },
            { id:"graduationYear", label:"Graduation Year",      placeholder:"Enter graduation year" },
          ].map(f => (
            <div key={f.id} className="space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground">{f.label}</Label>
              <Input
                value={(form as any)[f.id]}
                onChange={e => setForm(p => ({ ...p, [f.id]: e.target.value }))}
                placeholder={f.placeholder}
                className="rounded-xl bg-background/50 border-border/70"
              />
            </div>
          ))}
        </div>
      </div>

      {/* ── Education Records ── */}
      <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <GraduationCapIcon className="size-4 text-blue-400" />
          <h3 className="text-sm font-bold text-foreground">Education Records</h3>
          <Button size="sm" variant="outline" className="ml-auto rounded-xl text-xs" onClick={() => setEducation(p => [...p, emptyEdu()])}>
            <PlusIcon className="size-3.5 mr-1" /> Add
          </Button>
        </div>
        {education.length === 0 && (
          <p className="text-xs text-muted-foreground italic">No education records. Upload resume or add manually.</p>
        )}
        {education.map((e, i) => (
          <div key={i} className="rounded-xl border border-border/50 bg-muted/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground">Education #{i + 1}</span>
              <Button size="sm" variant="ghost" className="text-rose-400 hover:text-rose-300 h-7 px-2"
                onClick={() => setEducation(p => p.filter((_, j) => j !== i))}>
                <Trash2Icon className="size-3.5" />
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { key:"degree",      label:"Degree",      ph:"Enter degree name" },
                { key:"branch",      label:"Branch",      ph:"Enter branch" },
                { key:"institution", label:"Institution", ph:"Enter institution name" },
                { key:"cgpa",        label:"CGPA",        ph:"Enter CGPA" },
                { key:"startYear",   label:"Start Year",  ph:"Enter start year" },
                { key:"endYear",     label:"End Year",    ph:"Enter end year (leave blank if ongoing)" },
              ].map(f => (
                <div key={f.key} className="space-y-1">
                  <Label className="text-[11px] text-muted-foreground">{f.label}</Label>
                  <Input
                    value={(e as any)[f.key]}
                    onChange={ev => setEducation(p => p.map((x, j) => j===i ? {...x, [f.key]: ev.target.value} : x))}
                    placeholder={f.ph}
                    className="rounded-lg bg-background/50 border-border/70 h-9 text-sm"
                  />
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Switch
                checked={e.isCurrently}
                onCheckedChange={v => setEducation(p => p.map((x,j) => j===i ? {...x, isCurrently:v} : x))}
              />
              <Label className="text-xs text-muted-foreground">Currently Studying Here</Label>
            </div>
          </div>
        ))}
      </div>

      {/* ── Skills ── */}
      <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <Code2Icon className="size-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-foreground">Skills</h3>
          <Button size="sm" variant="outline" className="ml-auto rounded-xl text-xs" onClick={() => setSkills(p => [...p, emptySkill()])}>
            <PlusIcon className="size-3.5 mr-1" /> Add
          </Button>
        </div>
        {skills.length === 0 && (
          <p className="text-xs text-muted-foreground italic">No skills added. Upload resume or add manually.</p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {skills.map((s, i) => (
            <div key={i} className="flex items-center gap-2 rounded-xl border border-border/50 bg-muted/10 p-3">
              <div className="flex-1 min-w-0 space-y-2">
                <Input
                  value={s.name}
                  onChange={e => setSkills(p => p.map((x,j) => j===i ? {...x, name:e.target.value} : x))}
                  placeholder="Enter skill name"
                  className="rounded-lg bg-background/50 border-border/70 h-8 text-xs"
                />
                <div className="flex gap-2">
                  <select
                    value={s.level}
                    onChange={e => setSkills(p => p.map((x,j) => j===i ? {...x, level:e.target.value as any} : x))}
                    className="flex-1 rounded-lg bg-background/50 border border-border/70 px-2 py-1 text-xs text-foreground"
                  >
                    {["Beginner","Intermediate","Advanced","Expert"].map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                  <Input
                    value={s.yearsOfExperience}
                    onChange={e => setSkills(p => p.map((x,j) => j===i ? {...x, yearsOfExperience:e.target.value} : x))}
                    placeholder="Yrs exp"
                    className="w-20 rounded-lg bg-background/50 border-border/70 h-7 text-xs"
                  />
                </div>
              </div>
              <Button size="sm" variant="ghost" className="text-rose-400 hover:text-rose-300 h-7 px-1.5 shrink-0"
                onClick={() => setSkills(p => p.filter((_, j) => j !== i))}>
                <Trash2Icon className="size-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* ── Certifications ── */}
      <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <AwardIcon className="size-4 text-amber-400" />
          <h3 className="text-sm font-bold text-foreground">Certifications</h3>
          <Button size="sm" variant="outline" className="ml-auto rounded-xl text-xs" onClick={() => setCertifications(p => [...p, emptyCert()])}>
            <PlusIcon className="size-3.5 mr-1" /> Add
          </Button>
        </div>
        {certifications.length === 0 && (
          <p className="text-xs text-muted-foreground italic">No certifications. Upload resume or add manually.</p>
        )}
        {certifications.map((c, i) => (
          <div key={i} className="rounded-xl border border-border/50 bg-muted/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground">Certification #{i + 1}</span>
              <Button size="sm" variant="ghost" className="text-rose-400 hover:text-rose-300 h-7 px-2"
                onClick={() => setCertifications(p => p.filter((_, j) => j !== i))}>
                <Trash2Icon className="size-3.5" />
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { key:"name",   label:"Certificate Name", ph:"Enter certificate name" },
                { key:"issuer", label:"Issuing Body",     ph:"Enter issuing organization" },
                { key:"year",   label:"Year",             ph:"Enter year" },
                { key:"url",    label:"Certificate URL",  ph:"Enter certificate URL" },
              ].map(f => (
                <div key={f.key} className="space-y-1">
                  <Label className="text-[11px] text-muted-foreground">{f.label}</Label>
                  <Input
                    value={(c as any)[f.key]}
                    onChange={ev => setCertifications(p => p.map((x,j) => j===i ? {...x, [f.key]:ev.target.value} : x))}
                    placeholder={f.ph}
                    className="rounded-lg bg-background/50 border-border/70 h-9 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ── Projects ── */}
      <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <BriefcaseIcon className="size-4 text-purple-400" />
          <h3 className="text-sm font-bold text-foreground">Projects</h3>
          <Button size="sm" variant="outline" className="ml-auto rounded-xl text-xs" onClick={() => setProjects(p => [...p, emptyProj()])}>
            <PlusIcon className="size-3.5 mr-1" /> Add
          </Button>
        </div>
        {projects.length === 0 && (
          <p className="text-xs text-muted-foreground italic">No projects. Upload resume or add manually.</p>
        )}
        {projects.map((p, i) => (
          <div key={i} className="rounded-xl border border-border/50 bg-muted/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground">Project #{i + 1}</span>
              <Button size="sm" variant="ghost" className="text-rose-400 hover:text-rose-300 h-7 px-2"
                onClick={() => setProjects(pr => pr.filter((_, j) => j !== i))}>
                <Trash2Icon className="size-3.5" />
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { key:"title",       label:"Project Title",             ph:"Enter project title" },
                { key:"techStack",   label:"Tech Stack (comma separated)", ph:"Enter tech stack (comma separated)" },
                { key:"url",         label:"Project URL / GitHub",      ph:"Enter project or GitHub URL" },
              ].map(f => (
                <div key={f.key} className="space-y-1">
                  <Label className="text-[11px] text-muted-foreground">{f.label}</Label>
                  <Input
                    value={(p as any)[f.key]}
                    onChange={ev => setProjects(pr => pr.map((x,j) => j===i ? {...x, [f.key]:ev.target.value} : x))}
                    placeholder={f.ph}
                    className="rounded-lg bg-background/50 border-border/70 h-9 text-sm"
                  />
                </div>
              ))}
              <div className="sm:col-span-2 space-y-1">
                <Label className="text-[11px] text-muted-foreground">Description</Label>
                <textarea
                  rows={2}
                  value={p.description}
                  onChange={ev => setProjects(pr => pr.map((x,j) => j===i ? {...x, description:ev.target.value} : x))}
                  placeholder="Brief description of what this project does..."
                  className="w-full rounded-lg bg-background/50 border border-border/70 px-3 py-2 text-sm text-foreground resize-none"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Save All Changes ── */}
      <div className="flex items-center gap-4 rounded-2xl border border-primary/30 bg-primary/5 p-5">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="gap-2 rounded-xl font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20"
        >
          {saving ? <Loader2Icon className="size-4 animate-spin" /> : <SaveIcon className="size-4" />}
          {saving ? "Saving..." : "Save All Changes"}
        </Button>
        <p className="text-xs text-muted-foreground">
          Saves Personal Info, Academic Info, Education, and Skills to your profile.
        </p>
      </div>

      {/* ── Change Password ── */}
      <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <KeyRoundIcon className="size-4 text-primary" />
          <h3 className="text-sm font-bold text-foreground">Password & Credentials</h3>
        </div>
        <div className="space-y-3 max-w-md">
          {[
            { key:"current", label:"Current Password",     ph:"••••••••" },
            { key:"next",    label:"New Password",         ph:"••••••••" },
            { key:"confirm", label:"Confirm New Password", ph:"••••••••" },
          ].map(f => (
            <div key={f.key} className="space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground">{f.label}</Label>
              <Input
                type="password"
                value={(passwords as any)[f.key]}
                onChange={e => setPasswords(p => ({ ...p, [f.key]: e.target.value }))}
                placeholder={f.ph}
                className="rounded-xl bg-background/50 border-border/70"
              />
            </div>
          ))}
        </div>
        <Button
          variant="outline" size="sm"
          onClick={handleChangePassword}
          disabled={savingPw}
          className="rounded-xl font-semibold border-border/80 hover:bg-muted/50"
        >
          {savingPw ? <Loader2Icon className="size-3.5 animate-spin mr-2" /> : null}
          Update Password
        </Button>
      </div>

      {/* ── Notifications ── */}
      <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <BellRingIcon className="size-4 text-primary" />
          <h3 className="text-sm font-bold text-foreground">Notification Preferences</h3>
        </div>
        <div className="space-y-3">
          {(Object.keys(notifications) as (keyof typeof notifications)[]).map(key => (
            <div key={key} className="flex items-center justify-between rounded-xl border border-border/50 bg-muted/20 p-3.5">
              <div>
                <Label className="capitalize text-xs sm:text-sm font-bold text-foreground block">{key} Alerts</Label>
                <span className="text-[11px] text-muted-foreground">Real-time push & email alerts for {key} updates</span>
              </div>
              <Switch checked={notifications[key]} onCheckedChange={v => toggleNotifPref(key, v)} />
            </div>
          ))}
        </div>
      </div>

      {/* ── Danger Zone ── */}
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 backdrop-blur-md p-6 shadow-xl space-y-3">
        <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
          <AlertTriangleIcon className="size-4" />
          <span>Session & Account Management</span>
        </div>
        <p className="text-xs text-muted-foreground">Sign out of your active session.</p>
        <Button
          variant="destructive" size="sm"
          onClick={signOut}
          className="gap-2 rounded-xl font-semibold bg-rose-600 hover:bg-rose-500 text-white"
        >
          <LogOutIcon className="size-3.5" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
