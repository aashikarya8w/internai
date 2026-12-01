import path from "path";
import fs   from "fs";
import { Resume }  from "../models/Resume";
import { Student } from "../models/Student";
import { AppError } from "../middleware/errorMiddleware";
import { parseResume } from "./cvParserService";
import { matchingService } from "./matchingService";

export async function uploadResume(
  studentUserId: string,
  file: Express.Multer.File
) {
  const student = await Student.findOne({ userId: studentUserId });
  if (!student) throw new AppError("Student profile not found", 404, "NOT_FOUND");

  // Mark previous resumes inactive
  await Resume.updateMany({ studentId: student._id }, { isActive: false });

  // ── Parse CV FIRST so we can store result in the Resume document ─────────
  let parsed = null;
  try { parsed = await parseResume(file.path); } catch (e) { console.error("CV parse failed:", e); }

  // ── Save Resume document with parsedData attached ────────────────────────
  const resume = await Resume.create({
    studentId:  student._id,
    userId:     studentUserId,
    fileName:   file.originalname,
    filePath:   file.path,
    fileSize:   file.size,
    mimeType:   file.mimetype,
    isActive:   true,
    uploadedAt: new Date(),
    parsedData: parsed ?? null,
  });

  // ── Update student profile from parsed data ───────────────────────────────
  student.resumeUrl = `/uploads/resumes/${path.basename(file.path)}`;

  if (parsed) {
    // Replace skills (or clear if new resume has none)
    student.skills = parsed.skills.map((skillName) => ({
      name: skillName,
      level: "Intermediate",
      yearsOfExperience: 0,
    })) as any;

    if (parsed.skills.length > 0) {
      // Derive Core Interests & Domains directly from resume skills
      const lowerSkills = new Set(parsed.skills.map((s) => s.toLowerCase()));
      const derivedInterests: string[] = [];
      if (["html", "css", "javascript", "typescript", "react", "next.js", "angular", "vue.js", "bootstrap", "tailwind css", "php"].some((k) => lowerSkills.has(k))) {
        derivedInterests.push("Web Development");
      }
      if (["node.js", "express", "express.js", "django", "fastapi", "flask", "spring boot", "java", "mongodb", "mysql", "postgresql", "sql"].some((k) => lowerSkills.has(k))) {
        derivedInterests.push("Backend & Databases");
      }
      if (["machine learning", "deep learning", "tensorflow", "pytorch", "nlp", "data analysis", "pandas", "numpy"].some((k) => lowerSkills.has(k))) {
        derivedInterests.push("AI / Machine Learning");
      }
      if (["ethical hacking", "cybersecurity", "penetration testing", "networking"].some((k) => lowerSkills.has(k))) {
        derivedInterests.push("Cybersecurity & Networking");
      }
      if (["aws", "azure", "gcp", "docker", "kubernetes", "ci/cd", "linux"].some((k) => lowerSkills.has(k))) {
        derivedInterests.push("Cloud & DevOps");
      }
      if (["flutter", "react native", "android", "ios", "kotlin", "swift"].some((k) => lowerSkills.has(k))) {
        derivedInterests.push("Mobile App Development");
      }
      student.interests = derivedInterests;

      // Derive Preferred Industry Sectors directly from resume skills
      const derivedSectors: string[] = [];
      if (["html", "css", "javascript", "typescript", "react", "next.js", "angular", "vue.js", "node.js", "java", "php", "python"].some((k) => lowerSkills.has(k))) {
        derivedSectors.push("Software Development");
      }
      if (["mysql", "mongodb", "postgresql", "sql", "rest api", "express", "express.js"].some((k) => lowerSkills.has(k))) {
        derivedSectors.push("Information Technology");
      }
      if (["ethical hacking", "cybersecurity", "penetration testing", "networking"].some((k) => lowerSkills.has(k))) {
        derivedSectors.push("Cybersecurity");
      }
      if (["machine learning", "deep learning", "tensorflow", "pytorch", "data analysis"].some((k) => lowerSkills.has(k))) {
        derivedSectors.push("AI & Data Science");
      }
      if (["aws", "azure", "gcp", "docker", "kubernetes"].some((k) => lowerSkills.has(k))) {
        derivedSectors.push("Cloud Computing");
      }
      student.preferredSectors = derivedSectors;
    } else {
      student.interests = [];
      student.preferredSectors = [];
    }

    // Extract preferred locations & work mode from new resume
    const resumeTextLower = JSON.stringify(parsed).toLowerCase();
    const knownCities = ["Bengaluru", "Bangalore", "Delhi", "New Delhi", "Mumbai", "Hyderabad", "Pune", "Chennai", "Kolkata", "Noida", "Gurugram", "Punjab", "Chandigarh", "Patna", "Jaipur"];
    const matchedCities = knownCities.filter((c) => resumeTextLower.includes(c.toLowerCase()));
    student.preferredLocations = Array.from(new Set(matchedCities));

    if (resumeTextLower.includes("remote")) {
      student.preferredWorkMode = "Remote";
    } else if (resumeTextLower.includes("on-site") || resumeTextLower.includes("onsite")) {
      student.preferredWorkMode = "On-site";
    } else {
      student.preferredWorkMode = "Hybrid";
    }

    // Replace education cleanly (or clear if new resume has none)
    if (parsed.education.length > 0) {
      student.education = parsed.education.map(e => {
        const startYearParsed = parseInt(e.year?.split(/[-–]/)[0] || "");
        const endYearParsed   = parseInt(e.year?.split(/[-–]/)[1] || "");
        const isPresent = !e.year || e.year.toLowerCase().includes("present");
        const entry: any = {
          degree:      e.degree      || "",
          branch:      e.branch      || "",
          institution: e.institution || "",
          isCurrently: isPresent,
        };
        if (e.cgpa && e.cgpa > 0)             entry.cgpa       = e.cgpa;
        if (e.percentage && e.percentage > 0) entry.percentage = e.percentage;
        if (e.year)                           entry.period     = e.year;
        if (!isNaN(startYearParsed) && startYearParsed > 1990) entry.startYear = startYearParsed;
        if (!isNaN(endYearParsed)   && endYearParsed   > 1990) entry.endYear   = endYearParsed;
        return entry;
      }) as any;

      const edu0 = parsed.education[0];
      student.cgpa       = (edu0.cgpa && edu0.cgpa > 0) ? edu0.cgpa : (undefined as any);
      student.university = edu0.institution?.trim() || "";
      student.branch     = edu0.branch?.trim() || "";
      student.degree     = edu0.degree?.trim() || "";
    } else {
      student.education  = [] as any;
      student.cgpa       = undefined as any;
      student.university = "";
      student.branch     = "";
      student.degree     = "";
    }

    // Replace certifications cleanly
    const validCerts = parsed.certifications.filter(c => c.title && c.title.trim().length > 3);
    student.certifications = validCerts.map(c => {
      const cert: any = {
        name:   c.title.trim(),
        issuer: c.issuer?.trim() || "",
      };
      const yr = parseInt(c.year || "");
      if (!isNaN(yr) && yr > 2000) cert.year = yr;
      return cert;
    }) as any;

    // Replace projects cleanly
    const validProjects = parsed.projects.filter(p => p.title && p.title.trim());
    student.projects = validProjects.map(p => ({
      title:       p.title.trim(),
      description: p.description?.trim() || "",
      features:    p.features || [],
      period:      p.period || undefined,
      techStack:   p.technologies || [],
      url:         p.url || undefined,
    })) as any;

    // Update phone and name from the newly uploaded resume when present
    if (parsed.phone?.trim()) student.phone = parsed.phone.trim();
    if (parsed.name?.trim())  student.fullName = parsed.name.trim();

    // Recalculate profile completion
    let completion = 40;
    if (student.skills.length > 0)                    completion += 15;
    if (student.education.length > 0)                 completion += 15;
    if ((student.certifications?.length ?? 0) > 0)   completion += 10;
    if ((student.projects?.length ?? 0) > 0)          completion += 10;
    if (student.resumeUrl)                            completion += 10;
    student.profileCompletion = Math.min(100, completion);
  }

  await student.save();
  // Auto-generate AI recommendations based on the newly parsed resume & profile
  try {
    await matchingService.generateRecommendations(String(student._id));
  } catch (e) {
    console.warn("Auto-generate recommendations skipped:", e);
  }
  return { resume, parsed };
}

export async function getMyResumes(studentUserId: string) {
  const student = await Student.findOne({ userId: studentUserId }).lean();
  if (!student) throw new AppError("Profile not found", 404, "NOT_FOUND");
  return Resume.find({ studentId: student._id }).sort({ uploadedAt: -1 }).lean();
}

export async function deleteResume(studentUserId: string, resumeId: string) {
  const student = await Student.findOne({ userId: studentUserId }).lean();
  if (!student) throw new AppError("Profile not found", 404, "NOT_FOUND");
  const resume = await Resume.findOne({ _id: resumeId, studentId: student._id });
  if (!resume) throw new AppError("Resume not found", 404, "NOT_FOUND");
  if (fs.existsSync(resume.filePath)) fs.unlinkSync(resume.filePath);
  await resume.deleteOne();
}
