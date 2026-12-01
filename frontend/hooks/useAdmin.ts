"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useAuthStore } from "@/store/authStore";
import { adminApiService } from "@/services/api/adminApiService";

function unwrapList(res: unknown): Record<string, unknown>[] {
  const r = res as { data?: unknown };
  const d = (r?.data as { data?: unknown })?.data ?? r?.data ?? res;
  if (Array.isArray(d)) return d as Record<string, unknown>[];
  const obj = d as Record<string, unknown> | null;
  if (obj && Array.isArray(obj.items)) return obj.items as Record<string, unknown>[];
  return [];
}

function normalizeStudent(raw: Record<string, unknown>) {
  const edu = Array.isArray(raw.education) && raw.education.length > 0
    ? (raw.education[0] as Record<string, unknown>)
    : null;
  const rawSkills = Array.isArray(raw.skills) ? raw.skills : [];
  return {
    ...raw,
    id: String(raw.id || raw._id || ""),
    fullName: String(raw.fullName || "Student"),
    email: String(raw.email || ""),
    university: String(raw.university || edu?.institution || "N/A"),
    branch: String(raw.branch || edu?.branch || edu?.degree || "N/A"),
    degree: String(raw.degree || edu?.degree || "N/A"),
    cgpa: Number(raw.cgpa ?? edu?.cgpa ?? 0),
    city: String(raw.city || raw.location || "N/A"),
    state: String(raw.state || ""),
    skills: rawSkills.map((s) => (typeof s === "string" ? s : String((s as { name?: string })?.name || ""))).filter(Boolean),
    verificationStatus: String(raw.verificationStatus || "Pending"),
  };
}

function normalizeCompany(raw: Record<string, unknown>) {
  return {
    ...raw,
    id: String(raw.id || raw._id || ""),
    companyName: String(raw.companyName || "Company"),
    email: String(raw.email || ""),
    sector: String(raw.sector || raw.industry || "Technology"),
    city: String(raw.city || "N/A"),
    state: String(raw.state || ""),
    verificationStatus: String(raw.verificationStatus || "Pending"),
  };
}

function normalizeInternship(raw: Record<string, unknown>) {
  const seats = Number(raw.seats ?? raw.totalSeats ?? 0);
  return {
    ...raw,
    id: String(raw.id || raw._id || ""),
    companyId: String(raw.companyId || ""),
    companyName: String(raw.companyName || "Company"),
    title: String(raw.title || "Internship"),
    sector: String(raw.sector || "Technology"),
    city: String(raw.city || "N/A"),
    state: String(raw.state || ""),
    workMode: String(raw.workMode || "Remote"),
    duration: String(raw.duration || ""),
    stipendMin: Number(raw.stipendMin ?? 0),
    stipendMax: Number(raw.stipendMax ?? 0),
    seats,
    availableSeats: Number(raw.availableSeats ?? seats),
    totalApplications: Number(raw.totalApplications ?? 0),
    shortlistedCount: Number(raw.shortlistedCount ?? 0),
    status: String(raw.status || "Pending"),
  };
}

export function useAdmin() {
  const user = useAuthStore((s) => s.user);
  const [students, setStudents] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [internships, setInternships] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [allocations, setAllocations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    if (!user || user.role !== "admin") {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const [studRes, compRes, intRes, appRes, allocRes] = await Promise.allSettled([
        adminApiService.getStudents({ limit: 100 }),
        adminApiService.getCompanies({ limit: 100 }),
        adminApiService.getInternships({ limit: 100 }),
        adminApiService.getApplications({ limit: 100 }),
        adminApiService.getAllocations({ limit: 100 }),
      ]);

      if (studRes.status === "fulfilled") setStudents(unwrapList(studRes.value).map(normalizeStudent));
      if (compRes.status === "fulfilled") setCompanies(unwrapList(compRes.value).map(normalizeCompany));
      if (intRes.status === "fulfilled") setInternships(unwrapList(intRes.value).map(normalizeInternship));
      if (appRes.status === "fulfilled") {
        setApplications(
          unwrapList(appRes.value).map((a) => ({
            ...a,
            id: String(a.id || a._id || ""),
            matchScore: Number(a.matchScore ?? 0),
          }))
        );
      }
      if (allocRes.status === "fulfilled") {
        setAllocations(
          unwrapList(allocRes.value).map((a) => ({
            ...a,
            id: String(a.id || a._id || ""),
            matchScore: Number(a.matchScore ?? 0),
          }))
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin data");
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const stats = useMemo(() => {
    const totalApps = applications.length;
    const avgScore =
      totalApps > 0
        ? Math.round(applications.reduce((s, a) => s + (a.matchScore || 0), 0) / totalApps)
        : 0;
    const approvedAllocs = allocations.filter((a) => a.status === "Approved").length;
    const allocRate = totalApps > 0 ? Math.round((approvedAllocs / totalApps) * 100) : 0;

    return {
      totalStudents:            students.length,
      verifiedStudents:         students.filter((s) => s.verificationStatus === "Verified").length,
      pendingStudents:          students.filter((s) => s.verificationStatus === "Pending").length,
      totalCompanies:           companies.length,
      verifiedCompanies:        companies.filter((c) => c.verificationStatus === "Verified").length,
      pendingCompanies:         companies.filter((c) => c.verificationStatus === "Pending").length,
      totalInternships:         internships.length,
      activeInternships:        internships.filter((i) => i.status === "Active").length,
      pendingInternships:       internships.filter((i) => i.status === "Pending").length,
      totalApplications:        totalApps,
      shortlistedApplications:  applications.filter((a) => a.status === "Shortlisted").length,
      totalAllocations:         allocations.length,
      approvedAllocations:      approvedAllocs,
      pendingAllocations:       allocations.filter((a) => a.status === "Pending").length,
      totalSeats:               internships.reduce((sum, i) => sum + (i.seats || 0), 0),
      availableSeats:           internships.reduce((sum, i) => sum + (i.availableSeats || 0), 0),
      allocationRate:           allocRate,
      averageMatchScore:        avgScore,
      pendingVerifications:
        companies.filter((c) => c.verificationStatus === "Pending").length +
        students.filter((s) => s.verificationStatus === "Pending").length,
      pendingReallocations:     0,
      pendingSwaps:             0,
      totalOutcomes:            0,
    };
  }, [students, companies, internships, applications, allocations]);

  return {
    students,
    companies,
    internships,
    applications,
    allocations,
    verifications: [] as any[],
    checkIns: [] as any[],
    reallocations: [] as any[],
    swapRequests: [] as any[],
    evaluations: [] as any[],
    feedbacks: [] as any[],
    outcomes: [] as any[],
    assessmentResults: [] as any[],
    stats,
    isLoading,
    error,
    refetch: fetchAll,
  };
}
