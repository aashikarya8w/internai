"use client";

import { useState, useEffect, useCallback } from "react";
import { studentApiService } from "@/services/api/studentApiService";
import { useAuthStore } from "@/store/authStore";

function normalizeRecs(list: any[]) {
  return list
    .map((r: any, idx: number) => ({
      ...r,
      id: String(r._id ?? r.id ?? idx),
      internshipId: String(r.internshipId?._id ?? r.internshipId ?? ""),
      scoreBreakdown: r.scoreBreakdown ?? {
        skillMatch: r.skillScore ?? 0,
        qualification: r.qualificationScore ?? 0,
        location: r.locationScore ?? 0,
        interest: r.interestScore ?? 0,
        experience: r.experienceScore ?? 0,
      },
      matchReasons: r.matchReasons ?? r.reasons ?? [],
      whyThisMatch: r.whyThisMatch || (r.reasons?.length ? r.reasons.join(". ") : ""),
    }))
    .sort((a: any, b: any) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
}

export function useRecommendations() {
  const user = useAuthStore((s) => s.user);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const generate = useCallback(async () => {
    if (!user || user.role !== "student") return;
    setLoading(true);
    try {
      const res = (await studentApiService.generateRecommendations()) as any;
      const list = res?.data?.data ?? res?.data ?? [];
      if (Array.isArray(list)) {
        setRecommendations(normalizeRecs(list));
      }
    } catch (e) {
      console.warn("generateRecommendations error:", e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const fetchRecs = useCallback(async () => {
    if (!user || user.role !== "student") {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = (await studentApiService.getRecommendations()) as any;
      const list = res?.data?.data ?? res?.data ?? [];
      if (Array.isArray(list) && list.length > 0) {
        setRecommendations(normalizeRecs(list));
      } else {
        // Auto-generate recommendations from student's resume & profile if none exist yet
        const genRes = (await studentApiService.generateRecommendations()) as any;
        const genList = genRes?.data?.data ?? genRes?.data ?? [];
        if (Array.isArray(genList)) {
          setRecommendations(normalizeRecs(genList));
        }
      }
    } catch (e) {
      console.warn("useRecommendations error:", e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchRecs();
    const onSync = () => fetchRecs();
    window.addEventListener("internai:profile-updated", onSync);
    return () => window.removeEventListener("internai:profile-updated", onSync);
  }, [fetchRecs]);

  return {
    recommendations,
    topRecommendations: recommendations.slice(0, 5),
    total: recommendations.length,
    loading,
    refetch: fetchRecs,
    generate,
  };
}
