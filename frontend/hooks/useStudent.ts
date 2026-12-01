"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useAuthStore } from "@/store/authStore";
import { studentApiService } from "@/services/api/studentApiService";

function unwrapList(res: any): any[] {
  const d = res?.data?.data ?? res?.data ?? res;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.items)) return d.items;
  if (Array.isArray(d?.applications)) return d.applications;
  if (Array.isArray(d?.recommendations)) return d.recommendations;
  if (Array.isArray(d?.allocations)) return d.allocations;
  return [];
}

function computeReadinessFromProfile(student: any, recommendations: any[] = []) {
  if (!student) return null;
  const skillCount = student.skills?.length ?? 0;
  const projectCount = student.projects?.length ?? 0;
  const certCount = student.certifications?.length ?? 0;
  const eduCount = student.education?.length ?? 0;
  const expCount = student.previousInternships?.length ?? 0;
  const hasResume = Boolean(student.resumeUrl);
  const cgpa = Number(student.cgpa || 0);

  const skillReadiness = Math.min(100, skillCount * 10);
  const projectReadiness = Math.min(100, projectCount * 25 + certCount * 15);
  const qualificationReadiness = Math.min(
    100,
    (eduCount > 0 ? 35 : 0) + (cgpa > 0 ? Math.round(cgpa * 6.5) : 0)
  );
  const experienceReadiness = Math.min(100, expCount * 35 + (projectCount > 0 ? 25 : 0));
  const assessmentReadiness = hasResume ? Math.min(100, 40 + skillCount * 5) : 0;
  const overallReadiness = Math.round(
    (skillReadiness + projectReadiness + qualificationReadiness + experienceReadiness + assessmentReadiness) / 5
  );

  const actions: any[] = [];
  let running = overallReadiness;
  if (!hasResume) {
    running = Math.min(100, running + 15);
    actions.push({ id: "act_resume", action: "Upload your latest PDF Resume for ATS & skill extraction", category: "Qualification", effort: "Low", improvementDelta: 15, projectedImpact: running });
  }
  if (skillCount < 6) {
    running = Math.min(100, running + 12);
    actions.push({ id: "act_skills", action: `Add ${6 - skillCount} more verified technical skills to your profile`, category: "Skill", effort: "Low", improvementDelta: 12, projectedImpact: running });
  }
  const missingFromRecs = Array.from(
    new Set(recommendations.flatMap((r: any) => r.missingSkills || []).map((s: string) => s.trim()))
  ).slice(0, 3);
  if (missingFromRecs.length > 0) {
    running = Math.min(100, running + 5);
    actions.push({
      id: "act_gap",
      action: `Learn high-demand skills (${missingFromRecs.join(", ")}) requested by matched internships`,
      category: "Skill",
      effort: "Medium",
      improvementDelta: 5,
      projectedImpact: running,
    });
  }
  if (projectCount < 2) {
    running = Math.min(100, running + 10);
    actions.push({ id: "act_proj", action: "Add 1–2 real capstone or full-stack projects with tech stack", category: "Project", effort: "Medium", improvementDelta: 10, projectedImpact: running });
  }
  if (certCount === 0) {
    running = Math.min(100, running + 8);
    actions.push({ id: "act_cert", action: "Add industry certifications (AWS, Google, Coursera, NPTEL)", category: "Assessment", effort: "Medium", improvementDelta: 8, projectedImpact: running });
  }
  if (expCount === 0) {
    running = Math.min(100, running + 5);
    actions.push({
      id: "act_exp",
      action: "Apply to matched internships or log open-source experience to boost Practical Workplace Readiness",
      category: "Experience",
      effort: "Medium",
      improvementDelta: 5,
      projectedImpact: running,
    });
  }
  if (!student.githubUrl || !student.linkedinUrl) {
    running = Math.min(100, running + 3);
    actions.push({
      id: "act_links",
      action: "Connect your GitHub and LinkedIn URLs in Profile Settings for recruiter verification",
      category: "Qualification",
      effort: "Low",
      improvementDelta: 3,
      projectedImpact: running,
    });
  }
  running = Math.min(100, running + 4);
  actions.push({
    id: "act_assess",
    action: "Complete proctored mock technical assessments to lock in top-tier ranking",
    category: "Assessment",
    effort: "Low",
    improvementDelta: 4,
    projectedImpact: running,
  });

  return {
    id: `readiness_${student.id}`,
    studentId: student.id,
    internshipTitle: "Overall Profile Readiness",
    companyName: student.university || "Resume & Profile Twin",
    currentReadiness: overallReadiness,
    breakdown: {
      skillReadiness,
      assessmentReadiness,
      projectReadiness,
      qualificationReadiness,
      experienceReadiness,
      overallReadiness,
    },
    actions,
  };
}

export function useStudent() {
  const user = useAuthStore((s) => s.user);
  const [student, setStudent] = useState<any | null>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [allocations, setAllocations] = useState<any[]>([]);
  const [apiReadiness, setApiReadiness] = useState<any[]>([]);
  const [checkIns, setCheckIns] = useState<any[]>([]);
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [outcomes, setOutcomes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStudent = useCallback(async () => {
    if (!user || user.role !== "student") {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [
        profRes,
        appsRes,
        recsRes,
        allocsRes,
        readinessRes,
        checkInRes,
        fbRes,
        outRes,
      ] = await Promise.allSettled([
        studentApiService.getProfile(),
        studentApiService.getMyApplications({ limit: 50 }),
        studentApiService.getRecommendations(),
        studentApiService.getMyAllocations(),
        studentApiService.getReadiness(),
        studentApiService.getCheckIns(),
        studentApiService.getMyFeedback(),
        studentApiService.getOutcomes(),
      ]);

      if (profRes.status === "fulfilled") {
        const res = profRes.value as any;
        const raw = res?.data?.data ?? res?.data ?? null;
        if (raw && raw._id) {
          const rawSkills = Array.isArray(raw.skills) ? raw.skills : [];
          const rawEdu = Array.isArray(raw.education) ? raw.education : [];
          const rawPrev = Array.isArray(raw.previousInternships)
            ? raw.previousInternships
            : [];
          setStudent({
            ...raw,
            id: String(raw._id),
            userId: String(raw.userId ?? user.id),
            workMode: raw.preferredWorkMode ?? "Hybrid",
            skills: rawSkills
              .map((s: any) => (typeof s === "string" ? s : s.name))
              .filter(Boolean),
            skillDetails: rawSkills.map((s: any) =>
              typeof s === "string"
                ? { name: s, level: "Intermediate", yearsOfExperience: 0 }
                : {
                    name: s.name || "",
                    level: s.level || "Intermediate",
                    yearsOfExperience: s.yearsOfExperience || 0,
                  }
            ),
            education: rawEdu.map((e: any, idx: number) => ({
              ...e,
              id: String(e._id ?? e.id ?? idx),
            })),
            certifications: Array.isArray(raw.certifications)
              ? raw.certifications
              : [],
            projects: Array.isArray(raw.projects) ? raw.projects : [],
            interests: Array.isArray(raw.interests) ? raw.interests : [],
            preferredLocations: Array.isArray(raw.preferredLocations)
              ? raw.preferredLocations
              : [],
            preferredSectors: Array.isArray(raw.preferredSectors)
              ? raw.preferredSectors
              : [],
            previousInternships: rawPrev.map((p: any, idx: number) => ({
              ...p,
              id: String(p._id ?? p.id ?? idx),
            })),
          });
        } else {
          setStudent({
            id: `s_${user.id}`,
            userId: user.id,
            fullName: user.name || "Student",
            email: user.email || "",
            phone: "",
            city: "",
            state: "",
            university: "",
            branch: "",
            degree: "",
            cgpa: 0,
            graduationYear: 0,
            workMode: "Hybrid",
            skills: [],
            skillDetails: [],
            education: [],
            certifications: [],
            projects: [],
            interests: [],
            preferredLocations: [],
            preferredSectors: [],
            previousInternships: [],
            profileCompletion: 0,
            verificationStatus: "Pending",
          });
        }
      } else {
        setStudent({
          id: `s_${user.id}`,
          userId: user.id,
          fullName: user.name || "Student",
          email: user.email || "",
          phone: "",
          city: "",
          state: "",
          university: "",
          branch: "",
          degree: "",
          cgpa: 0,
          graduationYear: 0,
          workMode: "Hybrid",
          skills: [],
          skillDetails: [],
          education: [],
          certifications: [],
          projects: [],
          interests: [],
          preferredLocations: [],
          preferredSectors: [],
          previousInternships: [],
          profileCompletion: 0,
          verificationStatus: "Pending",
        });
      }

      if (appsRes.status === "fulfilled") {
        setApplications(
          unwrapList(appsRes.value).map((a: any, idx: number) => ({
            ...a,
            id: String(a._id ?? a.id ?? idx),
          }))
        );
      }

      if (recsRes.status === "fulfilled") {
        setRecommendations(
          unwrapList(recsRes.value).map((r: any, idx: number) => ({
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
          }))
        );
      }

      if (allocsRes.status === "fulfilled") {
        setAllocations(
          unwrapList(allocsRes.value).map((a: any, idx: number) => ({
            ...a,
            id: String(a._id ?? a.id ?? idx),
          }))
        );
      }

      if (readinessRes.status === "fulfilled") {
        const rd = (readinessRes.value as any)?.data?.data ?? (readinessRes.value as any)?.data;
        const list = Array.isArray(rd) ? rd : rd && typeof rd === "object" ? [rd] : [];
        const valid = list.filter(
          (item: any) =>
            item?.breakdown &&
            typeof item.breakdown.overallReadiness === "number" &&
            typeof item.breakdown.skillReadiness === "number"
        );
        if (valid.length > 0) setApiReadiness(valid);
      }

      if (checkInRes.status === "fulfilled") {
        setCheckIns(unwrapList(checkInRes.value));
      }

      if (fbRes.status === "fulfilled") {
        setFeedbacks(unwrapList(fbRes.value));
      }

      if (outRes.status === "fulfilled") {
        setOutcomes(unwrapList(outRes.value));
      }
    } catch (err) {
      console.warn("useStudent fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchStudent();
    const onSync = () => fetchStudent();
    window.addEventListener("internai:profile-updated", onSync);
    return () => window.removeEventListener("internai:profile-updated", onSync);
  }, [fetchStudent]);

  const activeAllocation = useMemo(
    () => allocations.find((a) => a.status === "Approved") ?? allocations[0] ?? null,
    [allocations]
  );

  const readinessProfiles = useMemo(() => {
    if (apiReadiness.length > 0) return apiReadiness;
    const computed = computeReadinessFromProfile(student, recommendations);
    return computed ? [computed] : [];
  }, [apiReadiness, student, recommendations]);

  const suitabilityResults = useMemo(() => {
    return recommendations.map((r: any) => ({
      id: `suit_${r.id}`,
      studentId: student?.id,
      internshipId: r.internshipId?._id ?? r.internshipId,
      internshipTitle: r.internshipId?.title ?? r.internshipTitle ?? "Internship",
      companyName: r.internshipId?.companyName ?? r.companyName ?? "",
      overallScore: r.matchScore ?? 0,
    }));
  }, [recommendations, student?.id]);

  const assessmentResults: any[] = [];

  return {
    student,
    loading,
    refetch: fetchStudent,
    applications,
    recommendations,
    allocations,
    activeAllocation,
    assessmentResults,
    suitabilityResults,
    readinessProfiles,
    checkIns,
    feedbacks,
    outcomes,
    stats: {
      applicationsCount: applications.length,
      recommendationsCount: recommendations.length,
      shortlistedCount: applications.filter((a) => a.status === "Shortlisted").length,
      allocationsCount: allocations.filter((a) => a.status === "Approved").length,
      topMatchScore: recommendations[0]?.matchScore ?? 0,
      topSuitability: suitabilityResults[0]?.overallScore ?? 0,
      currentReadiness: readinessProfiles[0]?.currentReadiness ?? 0,
      assessmentsPassed: 0,
    },
  };
}
