import { api } from "./apiClient";

export const studentApiService = {
  getProfile: () =>
    api.get("/students/profile"),

  updateProfile: (data: Record<string, unknown>) =>
    api.put("/students/profile", data),

  updateSkills: (skills: unknown[]) =>
    api.put("/students/skills", { skills }),

  updateEducation: (education: unknown[]) =>
    api.put("/students/education", { education }),

  getDashboard: () =>
    api.get("/students/dashboard"),

  getById: (id: string) =>
    api.get(`/students/${id}`),

  // Applications
  getMyApplications: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get("/applications/my", params),

  applyForInternship: (internshipId: string, resumeId?: string) =>
    api.post("/applications", { internshipId, resumeId }),

  withdrawApplication: (id: string) =>
    api.put(`/applications/${id}/withdraw`),

  getApplicationById: (id: string) =>
    api.get(`/applications/${id}`),

  // Allocations
  getMyAllocations: () =>
    api.get("/allocations/student/my"),

  // Recommendations
  getRecommendations: () =>
    api.get("/matching/recommendations"),

  generateRecommendations: () =>
    api.post("/matching/recommendations/generate"),

  // Notifications
  getNotifications: (params?: { page?: number; limit?: number }) =>
    api.get("/notifications", params),

  getUnreadCount: () =>
    api.get("/notifications/unread-count"),

  markNotificationRead: (id: string) =>
    api.patch(`/notifications/${id}/read`),

  markAllRead: () =>
    api.patch("/notifications/read-all"),

  // Skill gap & intelligence
  getSkillGap: () =>
    api.get("/skill-gap"),

  getSkillGapForInternship: (internshipId: string) =>
    api.get(`/skill-gap/internship/${internshipId}`),

  getReadiness: (internshipId?: string) =>
    api.get("/readiness", internshipId ? { internshipId } : undefined),

  runSimulator: (internshipId: string, changes: Record<string, unknown>) =>
    api.post("/simulator", { internshipId, changes }),

  getRoadmap: () =>
    api.get("/career-roadmap"),

  generateRoadmap: (internshipId?: string) =>
    api.post("/career-roadmap/generate", internshipId ? { internshipId } : {}),

  updateRoadmapProgress: (id: string, stepId: string, status: string) =>
    api.put(`/career-roadmap/${id}`, { stepId, status }),

  // Resume
  uploadResume: async (file: File) => {
    // Read token using the same priority order as apiClient.getToken()
    function getToken(): string | null {
      if (typeof window === "undefined") return null;
      try {
        const direct = localStorage.getItem("intern-ai-token");
        if (direct) return direct;
        const raw = localStorage.getItem("auth-storage") || localStorage.getItem("intern-ai-auth");
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed?.state?.accessToken ?? parsed?.accessToken ?? null;
      } catch { return null; }
    }
    const form = new FormData();
    form.append("resume", file);
    const token = getToken();
    if (!token) throw new Error("You are not logged in. Please log out and log back in to upload a resume.");
    const { getApiBaseUrl } = await import("./apiClient");
    const res = await fetch(`${getApiBaseUrl()}/resumes/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message ?? "Upload failed");
    }
    return data;
  },

  getResumes: () =>
    api.get("/resumes"),

  deleteResume: (id: string) =>
    api.delete(`/resumes/${id}`),

  // Verification & check-in
  generateQR: () =>
    api.post("/verification/generate-qr"),

  checkIn: (method: string, token?: string) =>
    api.post("/check-in", { method, token }),

  checkOut: () =>
    api.post("/check-out"),

  getCheckIns: () =>
    api.get("/check-in/student"),

  // Feedback
  submitFeedback: (data: Record<string, unknown>) =>
    api.post("/feedback", data),

  getMyFeedback: () =>
    api.get("/feedback/my"),

  // Outcomes & insights
  getOutcomes: () =>
    api.get("/outcomes/me"),

  getInsights: () =>
    api.get("/insights/me"),

  // Swap
  requestSwap: (targetStudentId: string, reason: string) =>
    api.post("/swaps/request", { targetStudentId, reason }),
};
