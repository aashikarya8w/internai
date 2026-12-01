"use client";

import { useMemo } from "react";
import { useAdmin } from "@/hooks/useAdmin";

export function useAnalytics() {
  const { students, companies, internships, applications, allocations, stats } = useAdmin();

  const sectorDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    internships.forEach((i) => {
      const key = i.sector || "Other";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([sector, count]) => ({ sector, name: sector, count, value: count }));
  }, [internships]);

  const allocationStatusData = useMemo(() => {
    const statuses = ["Approved", "Pending", "Recommended", "Rejected"];
    return statuses
      .map((status) => ({
        name: status,
        status,
        value: allocations.filter((a) => a.status === status).length,
      }))
      .filter((d) => d.value > 0);
  }, [allocations]);

  const applicationStatusData = useMemo(() => {
    const statuses = ["Applied", "Shortlisted", "Allocated", "Rejected", "Withdrawn"];
    return statuses
      .map((status) => ({
        name: status,
        status,
        value: applications.filter((a) => a.status === status).length,
      }))
      .filter((d) => d.value > 0);
  }, [applications]);

  const skillDemand = useMemo(() => {
    const counts = new Map<string, number>();
    internships.forEach((i) => {
      const req = Array.isArray(i.requiredSkills) ? (i.requiredSkills as string[]) : [];
      req.forEach((sk) => counts.set(sk, (counts.get(sk) ?? 0) + 1));
    });
    const total = Math.max(internships.length, 1);
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([skill, demand]) => ({
        name: skill,
        skill,
        value: Math.round((demand / total) * 100),
        demand,
        count: demand,
      }));
  }, [internships]);

  const stateData = useMemo(() => {
    const counts = new Map<string, { state: string; students: number; internships: number; allocations: number }>();
    const stateByInternship = new Map<string, string>();
    students.forEach((s) => {
      const st = String(s.state || "Other");
      const entry = counts.get(st) || { state: st, students: 0, internships: 0, allocations: 0 };
      entry.students++;
      counts.set(st, entry);
    });
    internships.forEach((i) => {
      const st = String(i.state || "Other");
      stateByInternship.set(i.id, st);
      const entry = counts.get(st) || { state: st, students: 0, internships: 0, allocations: 0 };
      entry.internships++;
      counts.set(st, entry);
    });
    allocations.forEach((al) => {
      if (al.status === "Approved") {
        const st = stateByInternship.get(String(al.internshipId)) || "Other";
        const entry = counts.get(st) || { state: st, students: 0, internships: 0, allocations: 0 };
        entry.allocations++;
        counts.set(st, entry);
      }
    });
    return Array.from(counts.values());
  }, [students, internships, allocations]);

  return {
    summary: {
      totalStudents: stats.totalStudents,
      totalCompanies: stats.totalCompanies,
      totalInternships: stats.totalInternships,
      totalApplications: stats.totalApplications,
      totalAllocations: stats.totalAllocations,
      allocationRate: stats.allocationRate,
      averageMatchScore: stats.averageMatchScore,
      filledSeats: stats.totalSeats - stats.availableSeats,
      totalSeats: stats.totalSeats,
      seatUtilization:
        stats.totalSeats > 0
          ? Math.round(((stats.totalSeats - stats.availableSeats) / stats.totalSeats) * 100)
          : 0,
    },
    applicationAnalytics: [] as any[],
    allocationAnalytics: [] as any[],
    sectorDistribution,
    skillDemand,
    stateData,
    sectorData: sectorDistribution,
    applicationsOverTime: [] as any[],
    allocationsOverTime: [] as any[],
    allocationStatusData,
    applicationStatusData,
    studentsCount: students.length,
    companiesCount: companies.length,
  };
}
