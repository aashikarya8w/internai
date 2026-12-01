"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { studentApiService } from "@/services/api/studentApiService";
import { useAuthStore } from "@/store/authStore";

export function useAllocations() {
  const user = useAuthStore((s) => s.user);
  const [allocations, setAllocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAllocs = useCallback(async () => {
    if (!user || user.role !== "student") return;
    setLoading(true);
    try {
      const res = (await studentApiService.getMyAllocations()) as any;
      const list = res?.data?.data ?? res?.data ?? [];
      if (Array.isArray(list)) {
        setAllocations(
          list.map((a: any, idx: number) => ({ ...a, id: String(a._id ?? a.id ?? idx) }))
        );
      }
    } catch (e) {
      console.warn("useAllocations error:", e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchAllocs();
  }, [fetchAllocs]);

  const activeAllocation = useMemo(
    () => allocations.find((a) => a.status === "Approved") ?? allocations[0] ?? null,
    [allocations]
  );

  return { allocations, activeAllocation, loading, refetch: fetchAllocs };
}

export function useAllAlllocations() {
  return [];
}
