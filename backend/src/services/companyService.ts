import { Company }     from "../models/Company";
import { User }        from "../models/User";
import { Internship }  from "../models/Internship";
import { Application } from "../models/Application";
import { Allocation }  from "../models/Allocation";
import { Student }     from "../models/Student";
import { Evaluation }  from "../models/Evaluation";
import { AppError }    from "../middleware/errorMiddleware";

async function ensureCompanyProfile(userId: string) {
  let company = await Company.findOne({ userId }).lean();
  if (company) return company;

  const user = await User.findById(userId).lean();
  if (!user) throw new AppError("Company user not found", 404, "NOT_FOUND");

  const created = await Company.create({
    userId: user._id,
    companyName: user.name || "Company",
    email: user.email || "",
    phone: user.phone || "",
    industry: "",
  });
  return created.toObject();
}

export async function getCompanyByUserId(userId: string) {
  return ensureCompanyProfile(userId);
}

export async function updateCompanyProfile(userId: string, data: Record<string, unknown>) {
  await ensureCompanyProfile(userId);
  const payload: Record<string, unknown> = { ...data };
  if (typeof payload.sector === "string" && !payload.industry) {
    payload.industry = payload.sector;
  }
  if (typeof payload.employeeCount === "string" && !payload.companySize) {
    payload.companySize = payload.employeeCount;
  }
  const c = await Company.findOneAndUpdate({ userId }, { $set: payload }, { new: true });
  if (!c) throw new AppError("Company not found", 404, "NOT_FOUND");
  return c;
}

export async function getCompanyDashboard(userId: string) {
  const company = await ensureCompanyProfile(userId);

  const [allInternships, allApplications, allocations] = await Promise.all([
    Internship.find({ companyId: company._id }).sort({ createdAt: -1 }).lean(),
    Application.find({ companyId: company._id }).sort({ appliedAt: -1 }).lean(),
    Allocation.find({ companyId: company._id }).lean(),
  ]);

  const active = allInternships.filter((i) => i.status === "Active");
  const totalSeats = active.reduce((s, i) => s + i.totalSeats, 0);
  const availableSeats = active.reduce((s, i) => s + i.availableSeats, 0);

  return {
    company,
    stats: {
      activeInternships:  active.length,
      totalApplications:  allApplications.length,
      shortlistedCount:   allApplications.filter((a) => a.status === "Shortlisted").length,
      allocatedCount:     allocations.filter((a) => a.status === "Approved").length,
      totalSeats,
      availableSeats,
    },
    recentInternships:  allInternships.slice(0, 5),
    recentApplications: allApplications.slice(0, 10),
    allocations,
  };
}

export async function getCompanyCandidates(
  userId: string,
  filters: { page: number; limit: number; search?: string; appliedOnly?: boolean }
): Promise<{ data: Record<string, unknown>[]; total: number }> {
  const company = await Company.findOne({ userId }).lean();
  if (!company) throw new AppError("Company not found", 404, "NOT_FOUND");

  const companyApps = await Application.find({ companyId: company._id })
    .sort({ appliedAt: -1 })
    .lean();

  const appsByStudent = new Map<string, typeof companyApps>();
  for (const app of companyApps) {
    const key = String(app.studentId);
    const list = appsByStudent.get(key) ?? [];
    list.push(app);
    appsByStudent.set(key, list);
  }

  const query: Record<string, unknown> = {};
  if (filters.appliedOnly) {
    query._id = { $in: Array.from(appsByStudent.keys()) };
  }
  if (filters.search) {
    query.$or = [
      { fullName:                 { $regex: filters.search, $options: "i" } },
      { email:                    { $regex: filters.search, $options: "i" } },
      { "education.institution":  { $regex: filters.search, $options: "i" } },
      { "education.degree":       { $regex: filters.search, $options: "i" } },
      { "education.branch":       { $regex: filters.search, $options: "i" } },
      { "skills.name":            { $regex: filters.search, $options: "i" } },
    ];
  }

  const skip = (filters.page - 1) * filters.limit;
  const [total, students] = await Promise.all([
    Student.countDocuments(query),
    Student.find(query).sort({ updatedAt: -1 }).skip(skip).limit(filters.limit).lean(),
  ]);

  const data = students.map((student) => {
    const apps = appsByStudent.get(String(student._id)) ?? [];
    const bestMatchScore = apps.reduce((max, a) => Math.max(max, a.matchScore ?? 0), 0);
    return {
      ...student,
      companyApplicationsCount: apps.length,
      bestMatchScore,
      latestApplicationStatus: apps[0]?.status ?? null,
    };
  });

  return { data, total };
}

export async function getCompanyCandidateById(userId: string, studentId: string) {
  const company = await Company.findOne({ userId }).lean();
  if (!company) throw new AppError("Company not found", 404, "NOT_FOUND");

  const student = await Student.findById(studentId).lean();
  if (!student) throw new AppError("Candidate not found", 404, "NOT_FOUND");

  const [applications, evaluations] = await Promise.all([
    Application.find({ companyId: company._id, studentId: student._id })
      .sort({ appliedAt: -1 })
      .lean(),
    Evaluation.find({ companyId: company._id, studentId: student._id })
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  return { student, applications, evaluations };
}

export async function getCompaniesList(filters: {
  page: number; limit: number; search?: string; status?: string; industry?: string;
}) {
  const { page, limit, search, status, industry } = filters;
  const query: Record<string, unknown> = {};
  if (status)   query.verificationStatus = status;
  if (industry) query.industry = { $regex: industry, $options: "i" };
  if (search)   query.$or = [
    { companyName: { $regex: search, $options: "i" } },
    { email:       { $regex: search, $options: "i" } },
  ];
  const skip  = (page - 1) * limit;
  const total = await Company.countDocuments(query);
  const data  = await Company.find(query).skip(skip).limit(limit).lean();
  return { data, total };
}
