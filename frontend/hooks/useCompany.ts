"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import type { Company } from "@/types/company";
import type { Internship } from "@/types/internship";
import type { Application } from "@/types/application";
import type { Allocation } from "@/types/allocation";
import { useAuthStore } from "@/store/authStore";
import { companyApiService } from "@/services/api/companyApiService";

function unwrapList(res: unknown): Record<string, unknown>[] {
  const r = res as { data?: unknown };
  const d = (r?.data as { data?: unknown })?.data ?? r?.data ?? res;
  if (Array.isArray(d)) return d as Record<string, unknown>[];
  const obj = d as Record<string, unknown> | null;
  if (obj && Array.isArray(obj.items)) return obj.items as Record<string, unknown>[];
  return [];
}

function normalizeCompany(raw: Record<string, unknown> | null): Company | null {
  if (!raw) return null;
  return {
    ...(raw as unknown as Company),
    id: String(raw.id || raw._id || ""),
    userId: String(raw.userId || ""),
    companyName: String(raw.companyName || "Company"),
    email: String(raw.email || ""),
    phone: String(raw.phone || ""),
    sector: String(raw.sector || raw.industry || "Technology"),
    description: String(raw.description || ""),
    state: String(raw.state || ""),
    city: String(raw.city || ""),
    address: String(raw.address || ""),
    employeeCount: String(raw.employeeCount || ""),
    establishedYear: Number(raw.establishedYear || 2020),
    verificationStatus: (raw.verificationStatus as Company["verificationStatus"]) || "Pending",
    isActive: raw.isActive !== false,
    totalInternships: Number(raw.totalInternships || 0),
    activeInternships: Number(raw.activeInternships || 0),
    totalSeats: Number(raw.totalSeats || 0),
    allocatedSeats: Number(raw.allocatedSeats || 0),
    createdAt: String(raw.createdAt || new Date().toISOString()),
    updatedAt: String(raw.updatedAt || new Date().toISOString()),
  };
}

function normalizeInternship(raw: Record<string, unknown>): Internship {
  const seats = Number(raw.seats ?? raw.totalSeats ?? 0);
  return {
    ...(raw as unknown as Internship),
    id: String(raw.id || raw._id || ""),
    companyId: String(raw.companyId || ""),
    seats,
    availableSeats: Number(raw.availableSeats ?? seats),
    totalApplications: Number(raw.totalApplications ?? 0),
    requiredSkills: Array.isArray(raw.requiredSkills)
      ? (raw.requiredSkills as string[])
      : Array.isArray(raw.skillsRequired)
        ? (raw.skillsRequired as string[])
        : [],
  };
}

function normalizeApplication(raw: Record<string, unknown>): Application {
  return {
    ...(raw as unknown as Application),
    id: String(raw.id || raw._id || ""),
    studentId: String((raw.studentId as { _id?: string })?._id || raw.studentId || ""),
    internshipId: String((raw.internshipId as { _id?: string })?._id || raw.internshipId || ""),
    companyId: String((raw.companyId as { _id?: string })?._id || raw.companyId || ""),
    matchScore: Number(raw.matchScore ?? 0),
  };
}

function normalizeAllocation(raw: Record<string, unknown>): Allocation {
  return {
    ...(raw as unknown as Allocation),
    id: String(raw.id || raw._id || ""),
    studentId: String((raw.studentId as { _id?: string })?._id || raw.studentId || ""),
    internshipId: String((raw.internshipId as { _id?: string })?._id || raw.internshipId || ""),
    companyId: String((raw.companyId as { _id?: string })?._id || raw.companyId || ""),
    matchScore: Number(raw.matchScore ?? 0),
  };
}

export function useCompany() {
  const user = useAuthStore((s) => s.user);
  const [company, setCompany] = useState<Company | null>(null);
  const [internships, setInternships] = useState<Internship[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [dashboardStats, setDashboardStats] = useState<Record<string, number> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    if (!user || user.role !== "company") {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const [dashRes, internRes, appRes, allocRes] = await Promise.allSettled([
        companyApiService.getDashboard(),
        companyApiService.getMyInternships({ limit: 100 }),
        companyApiService.getApplications({ limit: 100 }),
        companyApiService.getMyAllocations(),
      ]);

      if (dashRes.status === "fulfilled") {
        const payload = (dashRes.value as { data?: Record<string, unknown> })?.data;
        if (payload?.company) {
          setCompany(normalizeCompany(payload.company as Record<string, unknown>));
        }
        if (payload?.stats) {
          setDashboardStats(payload.stats as Record<string, number>);
        }
      } else {
        // Fallback to profile endpoint if dashboard failed
        const profRes = await companyApiService.getProfile();
        const prof = (profRes as { data?: Record<string, unknown> })?.data ?? null;
        setCompany(normalizeCompany(prof));
      }

      if (internRes.status === "fulfilled") {
        setInternships(unwrapList(internRes.value).map(normalizeInternship));
      }
      if (appRes.status === "fulfilled") {
        setApplications(unwrapList(appRes.value).map(normalizeApplication));
      }
      if (allocRes.status === "fulfilled") {
        setAllocations(unwrapList(allocRes.value).map(normalizeAllocation));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load company data");
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const stats = useMemo(() => {
    return {
      activeInternships:
        dashboardStats?.activeInternships ??
        internships.filter((i) => i.status === "Active").length,
      totalApplications: dashboardStats?.totalApplications ?? applications.length,
      shortlistedCount:
        dashboardStats?.shortlistedCount ??
        applications.filter((a) => a.status === "Shortlisted").length,
      allocatedCount:
        dashboardStats?.allocatedCount ??
        allocations.filter((a) => a.status === "Approved").length,
      availableSeats:
        dashboardStats?.availableSeats ??
        internships.reduce((sum, i) => sum + (i.availableSeats || 0), 0),
    };
  }, [dashboardStats, internships, applications, allocations]);

  return {
    company,
    internships,
    applications,
    allocations,
    stats,
    isLoading,
    error,
    refetch: fetchAll,
  };
}
