import { api } from "./api/apiClient";
import { companyApiService } from "./api/companyApiService";
import type { Company } from "@/types/company";

export async function getCompanyById(id: string): Promise<Company | null> {
  try {
    const res = await api.get<{ data?: Company }>(`/companies/${id}`);
    return (res as { data?: Company })?.data ?? null;
  } catch {
    return null;
  }
}

export async function getMyCompanyProfile(): Promise<Company | null> {
  try {
    const res = await companyApiService.getProfile();
    return (res as { data?: Company })?.data ?? null;
  } catch {
    return null;
  }
}

export async function updateCompanyProfile(
  _id: string,
  updates: Partial<Company>
): Promise<Company> {
  const res = await companyApiService.updateProfile(updates as Record<string, unknown>);
  const data = (res as { data?: Company })?.data;
  if (!data) throw new Error("Failed to update company profile.");
  return data;
}
