"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { studentApiService } from "@/services/api/studentApiService";
import { useAuthStore } from "@/store/authStore";
import type { ApplicationStatus } from "@/types/application";

export function useApplications() {
  const user = useAuthStore((s) => s.user);
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "all">("all");
  const [all, setAll] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchApps = useCallback(async () => {
    if (!user || user.role !== "student") return;
    setLoading(true);
    try {
      const res = (await studentApiService.getMyApplications({ limit: 100 })) as any;
      const list = res?.data?.data ?? res?.data ?? [];
      if (Array.isArray(list)) {
        setAll(list.map((a: any, idx: number) => ({ ...a, id: String(a._id ?? a.id ?? idx) })));
      }
    } catch (e) {
      console.warn("useApplications error:", e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchApps();
  }, [fetchApps]);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return all;
    return all.filter((a) => a.status === statusFilter);
  }, [all, statusFilter]);

  return {
    applications: filtered,
    allApplications: all,
    loading,
    refetch: fetchApps,
    statusFilter,
    setStatusFilter,
    counts: {
      all: all.length,
      Applied: all.filter((a) => a.status === "Applied").length,
      Shortlisted: all.filter((a) => a.status === "Shortlisted").length,
      Rejected: all.filter((a) => a.status === "Rejected").length,
      Waitlisted: all.filter((a) => a.status === "Waitlisted").length,
      Allocated: all.filter((a) => a.status === "Allocated").length,
      Withdrawn: all.filter((a) => a.status === "Withdrawn").length,
    },
  };
}
