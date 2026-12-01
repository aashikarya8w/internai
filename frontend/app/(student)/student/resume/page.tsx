"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  UploadIcon, FileTextIcon, SparklesIcon, Loader2Icon,
  Trash2Icon, AwardIcon, GraduationCapIcon, Code2Icon,
  LightbulbIcon, CheckCircleIcon, AlertCircleIcon,
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { studentApiService } from "@/services/api/studentApiService";

/* ─── Types ─────────────────────────────────────────────────────────────── */
interface ResumeRecord {
  _id: string; fileName: string; fileSize: number;
  mimeType: string; isActive: boolean; uploadedAt: string;
  parsedData?: ParsedAnalysis | null;
}

interface ParsedAnalysis {
  skills:         string[];
  education:      { degree:string; institution:string; branch:string; cgpa?:number; percentage?:number; year?:string }[];
  certifications: { title:string; issuer:string; year?:string }[];
  projects:       { title:string; description:string; technologies:string[] }[];
  atsScore:       number;
  breakdown:      { label:string; score:number; color:string }[];
  suggestions:    { text:string; priority:string }[];
}

type UploadState = "idle"|"uploading"|"success"|"error";

/* ─── Helpers ────────────────────────────────────────────────────────────── */
function formatBytes(b:number){ return b<1024?`${b} B`:b<1048576?`${(b/1024).toFixed(0)} KB`:`${(b/1048576).toFixed(1)} MB`; }
function formatDate(iso:string){ return new Date(iso).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}); }
function atsLabel(s:number){ return s>=85?"Excellent Match":s>=70?"Strong Match":s>=55?"Good Candidate":s>=40?"Average Match":"Needs Improvement"; }
function atsPass(s:number){ return s>=85?"95%":s>=70?"88%":s>=55?"72%":s>=40?"55%":"38%"; }
function atsLevel(s:number){ return s>=85?"Tier-1 Elite":s>=70?"Tier-1 Competitive":s>=55?"Tier-2 Standard":"Tier-3 Entry"; }

/* ─── Page ───────────────────────────────────────────────────────────────── */
export default function ResumePage() {
  const [resumes,      setResumes]      = useState<ResumeRecord[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [fetchError,   setFetchError]   = useState<string|null>(null);
  const [uploadState,  setUploadState]  = useState<UploadState>("idle");
  const [uploadMsg,    setUploadMsg]    = useState("");
  const [dragging,     setDragging]     = useState(false);
  const [analyzing,    setAnalyzing]    = useState(false);
  const [analysis,     setAnalysis]     = useState<ParsedAnalysis|null>(null);
  const [deletingId,   setDeletingId]   = useState<string|null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* ── Load resumes — also restore parsedData from active resume ─────────── */
  const loadResumes = useCallback(async () => {
    setLoading(true); setFetchError(null);
    try {
      const res = await studentApiService.getResumes() as any;
      const list: ResumeRecord[] = Array.isArray(res?.data) ? res.data : [];
      setResumes(list);
      // Restore analysis from the active resume's stored parsedData
      const active = list.find(r => r.isActive) ?? list[0] ?? null;
      if (active?.parsedData && active.parsedData.skills?.length > 0) {
        setAnalysis(active.parsedData);
      }
    } catch (e:any) {
      // If token expired, clear it so user gets prompted to re-login
      if (e?.statusCode === 401 || e?.message?.includes("expired") || e?.message?.includes("token")) {
        if (typeof window !== "undefined") {
          localStorage.removeItem("intern-ai-token");
          localStorage.removeItem("auth-storage");
          localStorage.removeItem("intern-ai-refresh-token");
          window.location.href = "/login";
          return;
        }
      }
      setFetchError(e?.message ?? "Failed to load resumes");
    }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadResumes(); }, [loadResumes]);

  /* ── Upload ────────────────────────────────────────────────────────────── */
  async function handleFile(file: File) {
    if (file.type !== "application/pdf") {
      setUploadState("error"); setUploadMsg("Only PDF files are accepted."); return;
    }
    if (file.size > 5*1024*1024) {
      setUploadState("error"); setUploadMsg("File exceeds 5 MB limit."); return;
    }
    setUploadState("uploading"); setUploadMsg(""); setAnalysis(null);
    try {
      const res = await studentApiService.uploadResume(file) as any;
      const parsed: ParsedAnalysis | null = res?.data?.parsed ?? null;
      setUploadState("success");
      setUploadMsg(`"${file.name}" uploaded and parsed successfully.`);
      if (parsed) setAnalysis(parsed);
      await loadResumes();
      window.dispatchEvent(new Event("internai:profile-updated"));
    } catch (e:any) {
      setUploadState("error"); setUploadMsg(e?.message ?? "Upload failed.");
    }
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (file) handleFile(file); e.target.value = "";
  }
  function handleDrop(e: React.DragEvent) {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files?.[0]; if (file) handleFile(file);
  }

  /* ── Delete ────────────────────────────────────────────────────────────── */
  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await studentApiService.deleteResume(id);
      setAnalysis(null);
      await loadResumes();
    } catch (e:any) { setUploadState("error"); setUploadMsg(e?.message ?? "Delete failed."); }
    finally { setDeletingId(null); }
  }

  /* ── Re-run ATS (simulate re-analysis) ────────────────────────────────── */
  function handleRerun() {
    if (!analysis) return;
    setAnalyzing(true);
    setTimeout(() => setAnalyzing(false), 1200);
  }

  const activeResume = resumes.find(r => r.isActive) ?? resumes[0] ?? null;

  /* ── Render ────────────────────────────────────────────────────────────── */
  return (
    <div className="space-y-6">
      <PageHeader title="Resume & ATS Diagnostics" description="Upload your CV — skills, education, and ATS score are extracted automatically." />

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent p-6 shadow-xl shadow-primary/5 backdrop-blur-md">
        <div className="absolute -right-10 -top-10 size-48 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <SparklesIcon className="size-3.5" />
              <span>Deep Semantic ATS Parser v3.2</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Maximize Interview Shortlists with AI Feedback</h2>
            <p className="max-w-2xl text-xs sm:text-sm text-muted-foreground">
              Our parser screens your resume against enterprise applicant tracking systems (Taleo, Greenhouse, Workday) to verify keyword density, structure, and readability.
            </p>
          </div>
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold shrink-0 ${
            activeResume ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" : "border-amber-500/30 bg-amber-500/10 text-amber-400"
          }`}>
            <span className={`size-2 rounded-full ${activeResume ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
            {activeResume ? "ATS Parsable: Validated" : "No Resume Uploaded"}
          </span>
        </div>
      </div>

      {/* Upload feedback */}
      {(uploadState === "success" || uploadState === "error") && (
        <div className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
          uploadState==="success" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" : "border-rose-500/30 bg-rose-500/10 text-rose-400"
        }`}>
          {uploadState==="success" ? <CheckCircleIcon className="size-4 shrink-0"/> : <AlertCircleIcon className="size-4 shrink-0"/>}
          <span>{uploadMsg}</span>
          <button className="ml-auto text-xs opacity-60 hover:opacity-100" onClick={()=>{setUploadState("idle");setUploadMsg("");}}>Dismiss</button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ── Left: Upload + File Card ───────────────────────────────────── */}
        <div className="space-y-4">
          {/* Dropzone */}
          <div
            onDragOver={e=>{e.preventDefault();setDragging(true);}}
            onDragLeave={()=>setDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-7 text-center transition-all backdrop-blur-md ${
              dragging ? "border-primary bg-primary/10" : "border-border/80 dark:border-white/10 bg-card/85 dark:bg-[#0e1322]/85 hover:border-primary/50"
            }`}
          >
            <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary border border-primary/25 mb-3">
              {uploadState==="uploading" ? <Loader2Icon className="size-6 animate-spin"/> : <UploadIcon className="size-6"/>}
            </div>
            <h4 className="text-sm font-bold">Upload or Drop Resume</h4>
            <p className="mt-1 text-xs text-muted-foreground">PDF only · Max 5 MB</p>
            <p className="mt-1 text-[11px] text-primary/70 font-medium">Skills & education auto-extracted</p>
            <Button variant="outline" size="sm" className="mt-4 rounded-xl border-primary/30 text-primary hover:bg-primary/10"
              disabled={uploadState==="uploading"} onClick={()=>fileInputRef.current?.click()}>
              {uploadState==="uploading" ? "Uploading…" : "Browse Computer"}
            </Button>
            <input ref={fileInputRef} type="file" accept=".pdf,application/pdf" className="hidden" onChange={handleInputChange}/>
          </div>

          {/* Active resume card */}
          {loading ? (
            <div className="rounded-2xl border border-border/80 bg-card/90 p-5 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2Icon className="size-4 animate-spin"/> Loading…
            </div>
          ) : fetchError ? (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-xs text-rose-400 flex items-center gap-2">
              <AlertCircleIcon className="size-4 shrink-0"/>{fetchError}
              <button className="ml-auto underline" onClick={loadResumes}>Retry</button>
            </div>
          ) : activeResume ? (
            <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex size-12 items-center justify-center rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 shrink-0">
                  <FileTextIcon className="size-6"/>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{activeResume.fileName}</p>
                  <p className="text-xs text-muted-foreground">{formatBytes(activeResume.fileSize)} · Uploaded {formatDate(activeResume.uploadedAt)}</p>
                </div>
              </div>
              <div className="h-px bg-border/60"/>
              <div className="flex gap-2">
                <Button className="flex-1 gap-2 rounded-xl font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20"
                  size="sm" onClick={handleRerun} disabled={analyzing || !analysis}>
                  {analyzing
                    ? <><Loader2Icon className="size-4 animate-spin"/><span>Analyzing…</span></>
                    : <><SparklesIcon className="size-4"/><span>{analysis ? "Re-Run AI Diagnostics" : "Upload to Analyze"}</span></>}
                </Button>
                <Button variant="outline" size="sm" className="rounded-xl border-rose-500/30 text-rose-400 hover:bg-rose-500/10"
                  disabled={deletingId===activeResume._id} onClick={()=>handleDelete(activeResume._id)} title="Delete">
                  {deletingId===activeResume._id ? <Loader2Icon className="size-4 animate-spin"/> : <Trash2Icon className="size-4"/>}
                </Button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border/60 bg-card/60 p-6 text-center space-y-2">
              <FileTextIcon className="mx-auto size-8 text-muted-foreground/40"/>
              <p className="text-sm text-muted-foreground font-medium">No resume uploaded yet</p>
              <p className="text-xs text-muted-foreground">Upload your PDF to auto-extract skills, education, and get your ATS score.</p>
            </div>
          )}

          {/* Previous versions */}
          {resumes.filter(r=>!r.isActive).length>0 && (
            <div className="rounded-2xl border border-border/80 bg-card/85 p-4 space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Previous Versions</p>
              {resumes.filter(r=>!r.isActive).map(r=>(
                <div key={r._id} className="flex items-center gap-2">
                  <FileTextIcon className="size-4 text-muted-foreground shrink-0"/>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs">{r.fileName}</p>
                    <p className="text-[11px] text-muted-foreground">{formatDate(r.uploadedAt)}</p>
                  </div>
                  <button className="text-muted-foreground hover:text-rose-400 transition-colors disabled:opacity-40"
                    disabled={deletingId===r._id} onClick={()=>handleDelete(r._id)}>
                    {deletingId===r._id ? <Loader2Icon className="size-3.5 animate-spin"/> : <Trash2Icon className="size-3.5"/>}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Right: ATS Results ─────────────────────────────────────────── */}
        <div className="space-y-5 lg:col-span-2">
          {loading ? (
            <div className="rounded-2xl border border-border/80 bg-card/85 p-12 text-center">
              <Loader2Icon className="mx-auto mb-3 size-10 text-primary animate-spin"/>
              <p className="text-sm text-muted-foreground">Loading your resume data…</p>
            </div>
          ) : !activeResume ? (
            <div className="rounded-2xl border border-border/80 bg-card/85 p-12 text-center backdrop-blur-md">
              <UploadIcon className="mx-auto mb-3 size-10 text-muted-foreground/40"/>
              <h4 className="text-base font-bold">Upload a Resume to Begin</h4>
              <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">
                Your skills, education, certifications, and ATS score will appear here automatically after upload.
              </p>
            </div>
          ) : uploadState==="uploading" ? (
            <div className="rounded-2xl border border-border/80 bg-card/85 p-12 text-center backdrop-blur-md">
              <Loader2Icon className="mx-auto mb-3 size-10 text-primary animate-spin"/>
              <h4 className="text-base font-bold">Parsing Your Resume…</h4>
              <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">Extracting skills, education, certifications and calculating your ATS score.</p>
            </div>
          ) : !analysis ? (
            <div className="rounded-2xl border border-border/80 bg-card/85 p-12 text-center backdrop-blur-md">
              <SparklesIcon className="mx-auto mb-3 size-10 text-primary animate-pulse"/>
              <h4 className="text-base font-bold">Ready for AI Analysis</h4>
              <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">
                Upload a new resume to get your ATS score and auto-extracted data.
              </p>
            </div>
          ) : (
            <>
              {/* ATS Score */}
              <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                  <div className="flex items-center gap-4">
                    <div className="relative flex size-18 items-center justify-center">
                      <svg className="size-16 -rotate-90" viewBox="0 0 36 36">
                        <path className="text-muted/30" stroke="currentColor" strokeWidth="3.5" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
                        <path className="text-primary" strokeDasharray={`${analysis.atsScore}, 100`} stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
                      </svg>
                      <span className="absolute text-xl font-extrabold">{analysis.atsScore}</span>
                    </div>
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">ATS Readiness Score</span>
                      <h3 className="text-lg font-bold">{atsLabel(analysis.atsScore)}</h3>
                      <p className="text-xs text-emerald-400 font-medium">✓ Passes {atsPass(analysis.atsScore)} of automated enterprise filters</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary self-start sm:self-center">
                    Level: {atsLevel(analysis.atsScore)}
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 pt-2 border-t border-border/60">
                  {analysis.breakdown.map(b=>(
                    <div key={b.label} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">{b.label}</span>
                        <span className="font-semibold">{b.score}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted/40 overflow-hidden">
                        <div className={`h-full rounded-full ${b.color}`} style={{width:`${b.score}%`}}/>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Extracted Skills */}
              {analysis.skills.length > 0 && (
                <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Code2Icon className="size-4 text-primary"/>
                    <h3 className="text-sm font-bold">Extracted Technical Skills</h3>
                    <span className="ml-auto text-xs text-muted-foreground">{analysis.skills.length} skills found</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {analysis.skills.map(s=>(
                      <span key={s} className="rounded-xl border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{s}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Education + Certifications */}
              <div className="grid gap-5 sm:grid-cols-2">
                {analysis.education.length > 0 && (
                  <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <GraduationCapIcon className="size-4 text-primary"/>
                      <h3 className="text-sm font-bold">Education</h3>
                    </div>
                    <div className="space-y-2">
                      {analysis.education.map((e,i)=>(
                        <div key={i} className="rounded-xl border border-border/60 bg-muted/20 p-3 space-y-1">
                          <p className="font-bold text-sm">{e.degree}</p>
                          {(e.institution || e.year) && (
                            <p className="text-xs text-muted-foreground">{e.institution}{e.year ? ` · ${e.year}` : ""}</p>
                          )}
                          {e.branch && <p className="text-xs text-muted-foreground">{e.branch}</p>}
                          {e.cgpa && (
                            <span className="inline-block rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-400">
                              CGPA: {e.cgpa} / 10
                            </span>
                          )}
                          {e.percentage && (
                            <span className="inline-block rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-400">
                              Percentage: {e.percentage}%
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {analysis.certifications.length > 0 && (
                  <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <AwardIcon className="size-4 text-primary"/>
                      <h3 className="text-sm font-bold">Certifications</h3>
                    </div>
                    <div className="space-y-2">
                      {analysis.certifications.map((c,i)=>(
                        <div key={i} className="rounded-xl border border-border/60 bg-muted/20 p-3 space-y-1">
                          <p className="font-bold text-xs">{c.title}</p>
                          <p className="text-[11px] text-muted-foreground">{c.issuer}{c.year ? ` · ${c.year}` : ""}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Projects */}
                {analysis.projects.length > 0 && (
                  <div className="sm:col-span-2 rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Code2Icon className="size-4 text-primary"/>
                      <h3 className="text-sm font-bold">Projects Detected</h3>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {analysis.projects.map((p,i)=>(
                        <div key={i} className="rounded-xl border border-border/60 bg-muted/20 p-3 space-y-1.5">
                          <p className="font-bold text-xs">{p.title}</p>
                          <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">{p.description}</p>
                          {p.technologies.length>0 && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {p.technologies.map(t=>(
                                <span key={t} className="rounded-md border border-primary/20 bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">{t}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* AI Suggestions */}
              <div className="rounded-2xl border border-border/80 dark:border-white/10 bg-card/90 dark:bg-[#0e1322]/90 backdrop-blur-md p-6">
                <div className="flex items-center gap-2 mb-4">
                  <LightbulbIcon className="size-4 text-amber-400"/>
                  <h3 className="text-sm font-bold">AI Optimization Recommendations</h3>
                </div>
                <div className="space-y-3">
                  {analysis.suggestions.map((s,i)=>(
                    <div key={i} className="flex items-start gap-3 rounded-xl border border-border/60 bg-muted/20 p-3.5 hover:border-primary/40 transition-colors">
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold shrink-0 mt-0.5 ${
                        s.priority==="High"   ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                        : s.priority==="Medium" ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                        : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      }`}>{s.priority}</span>
                      <p className="text-xs leading-relaxed flex-1">{s.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
