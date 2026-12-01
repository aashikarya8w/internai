import { getApiBaseUrl } from "@/services/api/apiClient";

export interface PublicStats {
  totalStudents: number;
  totalCompanies: number;
  totalInternships: number;
  totalSeats: number;
  totalAllocations: number;
  approvedAllocations: number;
  avgMatchScore: number;
  fairnessScore: number;
}

/**
 * Fetches live aggregate counts from MongoDB via GET /api/public/stats.
 */
export async function fetchPublicStats(): Promise<PublicStats | null> {
  try {
    const res = await fetch(`${getApiBaseUrl()}/public/stats`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.success && json?.data ? (json.data as PublicStats) : null;
  } catch {
    return null;
  }
}
