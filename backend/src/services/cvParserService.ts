/**
 * CV Parser Service
 * Extracts skills, education, certifications, projects, and basic info
 * from raw PDF text using pattern matching.
 */
import fs from "fs";
import path from "path";

// ── Known skills dictionary ──────────────────────────────────────────────────
const KNOWN_SKILLS = [
  // Frontend
  "React","Next.js","Angular","Vue.js","JavaScript","TypeScript","HTML","CSS",
  "Tailwind CSS","Bootstrap","SASS","Redux","GraphQL","Webpack","Vite",
  // Backend
  "Node.js","Express.js","Express","Django","FastAPI","Flask","Spring Boot",
  "Java","Python","C++","C#","Go","Rust","PHP","Ruby","Kotlin","Swift",
  "REST API","REST","gRPC","WebSockets","Socket.io",
  // Database
  "MongoDB","PostgreSQL","MySQL","SQLite","Redis","Cassandra","Firebase",
  "DynamoDB","Elasticsearch","SQL","NoSQL","Prisma","Mongoose",
  // Cloud / DevOps
  "AWS","Azure","GCP","Docker","Kubernetes","CI/CD","Jenkins","GitHub Actions",
  "Terraform","Linux","Nginx","Vercel","Netlify",
  // AI / Data
  "Machine Learning","Deep Learning","TensorFlow","PyTorch","Keras","OpenCV",
  "NLP","Data Analysis","Pandas","NumPy","Scikit-learn","Matplotlib","Power BI",
  "Tableau","Hadoop","Spark",
  // Mobile
  "Flutter","React Native","Android","iOS","Dart","Kotlin",
  // Embedded / IoT
  "Embedded C","Arduino","Raspberry Pi","IoT","MATLAB","AutoCAD","VHDL",
  // Tools / Process
  "Git","GitHub","GitLab","Jira","Figma","Postman","Swagger","Agile","Scrum",
  "Bitbucket","VS Code","IntelliJ","Linux","Bash","Shell","PowerShell",
  // Security
  "Cybersecurity","Networking","Ethical Hacking","Penetration Testing",
  // Soft / Academic
  "Communication","Problem Solving","Leadership","Teamwork",
  "CGPA 8+","System Design","Blockchain","Solidity","Web3",
];

// Lowercase lookup set for fast matching
const SKILL_SET = new Set(KNOWN_SKILLS.map(s => s.toLowerCase()));

// ── Degree keywords ──────────────────────────────────────────────────────────
const DEGREE_PATTERNS = [
  /\bB\.?Tech\b/i, /\bB\.?E\b/i, /\bB\.?Sc\b/i, /\bB\.?Com\b/i, /\bB\.?A\b/i,
  /\bM\.?Tech\b/i, /\bM\.?E\b/i, /\bM\.?Sc\b/i, /\bMBA\b/i, /\bPhD\b/i,
  /\bBachelor/i, /\bMaster/i, /\bDoctorate/i,
];

// ── Certification keywords ───────────────────────────────────────────────────
const CERT_ISSUERS = [
  "coursera","udemy","edx","nptel","google","amazon","aws","microsoft","meta",
  "oracle","cisco","ibm","infosys","tcs","nasscom","hackerrank","leetcode",
  "linkedin learning","pluralsight","udacity","simplilearn","great learning",
];

export interface ParsedResume {
  skills:         string[];
  education:      ParsedEducation[];
  certifications: ParsedCertification[];
  projects:       ParsedProject[];
  name?:          string;
  email?:         string;
  phone?:         string;
  cgpa?:          number;
  // ATS analysis
  atsScore:       number;
  breakdown: {
    label: string;
    score: number;
    color: string;
  }[];
  suggestions: {
    text:     string;
    priority: "High" | "Medium" | "Low";
  }[];
}

export interface ParsedEducation {
  degree:      string;
  institution: string;
  branch:      string;
  cgpa?:       number;
  percentage?: number;
  year?:       string;
}

export interface ParsedCertification {
  title:  string;
  issuer: string;
  year?:  string;
}

export interface ParsedProject {
  title:        string;
  description:  string;
  features?:    string[];
  period?:      string;
  technologies: string[];
  url?:         string;
}

// ── PDF text extractor — uses pdf-parse (handles all PDF encodings) + fallback ──
async function extractTextFromPDF(filePath: string): Promise<string> {
  try {
    const pdfParse = require("pdf-parse/lib/pdf-parse.js");
    const buf = fs.readFileSync(filePath);
    const data = await pdfParse(buf);
    if (data?.text && data.text.trim().length > 30) {
      return data.text
        .replace(/\r/g, "")
        .split("\n")
        .map((l: string) => l.replace(/\s+/g, " ").trim())
        .filter(Boolean)
        .join("\n")
        .replace(/\bS\s+KILLS\b/gi, "\nSKILLS\n")
        .replace(/\bP\s+ROJECTS?\b/gi, "\nPROJECTS\n")
        .replace(/\bE\s+DUCATION\b/gi, "\nEDUCATION\n")
        .replace(/\bC\s+ERTIFICATES?\b/gi, "\nCERTIFICATES\n")
        .replace(/\bC\s+ERTIFICATIONS?\b/gi, "\nCERTIFICATIONS\n")
        .replace(/\bT\s+RAINING\b/gi, "\nTRAINING\n")
        .replace(/\bA\s+CHIEVEMENTS?\b/gi, "\nACHIEVEMENTS\n");
    }
  } catch (e) {
    console.warn("pdf-parse fallback triggered:", e);
  }
  return extractTextFromPDFFallback(filePath);
}

function extractTextFromPDFFallback(filePath: string): string {
  try {
    const zlib = require("zlib") as typeof import("zlib");
    const buf  = fs.readFileSync(filePath);
    const str  = buf.toString("binary");
    const rawLines: string[] = [];

    // ── Strategy 1: decompress FlateDecode streams ──────────────────────────
    const streamRegex = /stream\r?\n/g;
    let match: RegExpExecArray | null;
    while ((match = streamRegex.exec(str)) !== null) {
      const start = match.index + match[0].length;
      const end   = str.indexOf("endstream", start);
      if (end === -1 || end - start < 4) continue;
      const streamBuf = buf.slice(start, end);
      let inflated: Buffer | null = null;
      try { inflated = zlib.inflateSync(streamBuf); } catch {}
      if (!inflated) try { inflated = zlib.inflateRawSync(streamBuf); } catch {}
      if (!inflated) continue;

      const content = inflated.toString("latin1");
      const btBlocks = content.match(/BT[\s\S]*?ET/g) || [];
      for (const block of btBlocks) {
        const tdParts = block.split(/(?:T[dD]|T\*)/);
        for (const part of tdParts) {
          let t = "";
          const tjs = part.match(/\(([^)]*)\)\s*Tj/g) || [];
          for (const tj of tjs) { const m = tj.match(/\(([^)]*)\)/); if (m) t += m[1]; }
          const tJs = part.match(/\[([^\]]*)\]\s*TJ/g) || [];
          for (const tJ of tJs) {
            const inner = tJ.match(/\[([^\]]*)\]/)?.[1] || "";
            const parts2 = inner.match(/\(([^)]*)\)/g) || [];
            t += parts2.map((p: string) => p.slice(1, -1)).join("");
          }
          if (t.trim()) rawLines.push(t.trim());
        }
      }
    }

    // ── Strategy 2: fallback for uncompressed PDFs ──────────────────────────
    if (rawLines.length < 5) {
      const raw = buf.toString("latin1");
      const rawBlocks = raw.match(/BT[\s\S]*?ET/g) || [];
      for (const block of rawBlocks) {
        const tjs = block.match(/\(([^)]*)\)\s*Tj/g) || [];
        for (const tj of tjs) { const m = tj.match(/\(([^)]*)\)/); if (m) rawLines.push(m[1]); }
      }
    }

    // ── Merge fragmented word-per-line PDF output into readable text ─────────
    // This PDF renders every word/punctuation as a separate Td chunk.
    // Strategy: accumulate tokens, insert newline only at section headers.
    const SECTION_HEADERS = [
      "SKILLS","PROJECTS","EDUCATION","CERTIFICATES","CERTIFICATIONS",
      "TRAINING","ACHIEVEMENTS","EXPERIENCE","SUMMARY","OBJECTIVE",
      "INTERNSHIP","AWARDS","PUBLICATIONS","LANGUAGES","HOBBIES",
    ];

    const merged: string[] = [];
    let current = "";

    function flush() {
      const t = current.replace(/\s+/g," ").trim();
      if (t.length > 0) merged.push(t);
      current = "";
    }

    for (let i = 0; i < rawLines.length; i++) {
      const token = rawLines[i].trim();
      if (!token) continue;

      // Reconstruct split section headers like "P" + "ROJECTS" → "PROJECTS"
      const combined = (current.trim() + token).toUpperCase().replace(/\s/g,"");
      const isHeader = SECTION_HEADERS.some(h => combined === h || token.toUpperCase() === h);
      const prevPlusToken = (current.trim().slice(-1) + token).toUpperCase();
      const isSplitHeader = SECTION_HEADERS.some(h =>
        h.startsWith(current.trim().toUpperCase()) && h === (current.trim() + token).toUpperCase()
      );

      if (isHeader || isSplitHeader) {
        flush();
        merged.push((current.trim() + token).toUpperCase().trim() || token.toUpperCase());
        current = "";
        continue;
      }

      // Single uppercase letter (split header like "P" before "ROJECTS" or "S" before "KILLS")
      if (/^[A-Z]$/.test(token) && i + 1 < rawLines.length) {
        const next = rawLines[i+1]?.trim() || "";
        const together = token + next;
        if (SECTION_HEADERS.some(h => h === together.toUpperCase())) {
          flush();
          merged.push(together.toUpperCase());
          i++; // skip next token
          current = "";
          continue;
        }
      }

      // Escaped parens from PDF like \( → (
      const cleanToken = token.replace(/\\\(/g,"(").replace(/\\\)/g,")").replace(/\\\\/g,"\\");

      // Join: if prev ends with hyphen, no space; otherwise space
      if (current.endsWith("-") || current.endsWith("/")) {
        current += cleanToken;
      } else if (current.length === 0) {
        current = cleanToken;
      } else if (/^[,.:;|]$/.test(cleanToken)) {
        current += cleanToken;
      } else {
        current += " " + cleanToken;
      }

      // Flush on natural sentence endings
      if (/[.!?]$/.test(current.trim())) {
        flush();
      }
    }
    flush();

    return merged.join("\n");
  } catch (err) {
    console.error("PDF read error:", err);
    return "";
  }
}

// ── Main parse function ──────────────────────────────────────────────────────
export async function parseResume(filePath: string): Promise<ParsedResume> {
  const text = await extractTextFromPDF(filePath);

  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  const skills         = extractSkills(text);
  const education      = extractEducation(lines);
  const certifications = extractCertifications(lines);
  const projects       = extractProjects(lines, skills);
  const name           = extractName(lines);
  const email          = extractEmail(text);
  const phone          = extractPhone(text);
  const cgpa           = extractCGPA(text);

  const { atsScore, breakdown, suggestions } = computeATS(skills, education, certifications, projects, text);

  return { skills, education, certifications, projects, name, email, phone, cgpa, atsScore, breakdown, suggestions };
}

// ── Skill extraction ─────────────────────────────────────────────────────────
function extractSkills(text: string): string[] {
  const found = new Set<string>();
  const lower = text.toLowerCase();

  for (const skill of KNOWN_SKILLS) {
    const pattern = new RegExp(`\\b${escapeRegex(skill.toLowerCase())}\\b`);
    if (pattern.test(lower)) found.add(skill);
  }

  return Array.from(found);
}

// ── Education extraction ─────────────────────────────────────────────────────
function extractEducation(lines: string[]): ParsedEducation[] {
  const results: ParsedEducation[] = [];
  const eduSection = extractSection(lines, ["education", "academic", "qualification"]);
  const pool = eduSection.length > 0 ? eduSection : lines;
  const blockText = pool.join(" ").replace(/\s+/g, " ").trim();

  // Helper to clean institution strings from degree/cgpa/percentage noise
  const cleanInst = (s: string) =>
    s
      .replace(/(?:Bachelor(?:\s+of\s+Technology)?|B\.?Tech|Master(?:\s+of\s+Technology)?|M\.?Tech|Intermediate|Matriculation|Class\s*XII|Class\s*X)[^,;]*/gi, "")
      .replace(/;?\s*(?:CGPA|GPA|Percentage)\s*:?\s*[\d.]+%?/gi, "")
      .replace(/Since\s+(?:[A-Za-z]+\s+)?20\d{2}/gi, "")
      .replace(/^[\s\-–,;:|]+|[\s\-–,;:|]+$/g, "")
      .trim();

  // 1. Higher Education (B.Tech / M.Tech / B.Sc / MBA / etc.)
  const higherMatch = blockText.match(/(Bachelor(?:\s+of\s+[A-Za-z]+)?|B\.?Tech|B\.?E\.?|B\.?Sc|M\.?Tech|M\.?E\.?|M\.?Sc|MBA|PhD|Master(?:\s+of\s+[A-Za-z]+)?)/i);
  if (higherMatch) {
    const idx = blockText.indexOf(higherMatch[0]);
    const before = blockText.slice(Math.max(0, idx - 120), idx).trim();
    const after = blockText.slice(idx, idx + 220);

    const rawDeg = higherMatch[0].trim();
    const degree = /^bachelor of technology$/i.test(rawDeg)
      ? "Bachelor of Technology (B.Tech)"
      : /^master of technology$/i.test(rawDeg)
      ? "Master of Technology (M.Tech)"
      : rawDeg;

    const branch = extractBranch(after);
    const cgpa = extractCGPAFromText(after);
    const periodMatch = after.match(/(Since\s+(?:[A-Za-z]+\s+)?20\d{2}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+20\d{2}\s*[-–]\s*(?:Present|20\d{2})|20\d{2}\s*[-–]\s*(?:Present|20\d{2}))/i);
    const yearStr = periodMatch
      ? periodMatch[0].replace(/^Since\s+/i, "") + (/^Since/i.test(periodMatch[0]) ? " – Present" : "")
      : undefined;

    // Look for university/college in `before` first, else in `pool`
    let inst = cleanInst(
      before.match(/([A-Z][A-Za-z\s.,&]+(?:University|Institute|College|IIT|NIT|BITS|VIT|LPU)[A-Za-z\s.,]*)/)?.[0] || ""
    );
    if (!inst) {
      const instLine = pool.find((l) => /university|institute|iit|nit|bits|vit|amity|lovely/i.test(l)) || "";
      inst = cleanInst(instLine);
    }

    results.push({ degree, institution: inst, branch, cgpa, year: yearStr });
  }

  // 2. Intermediate (Class XII / 12th)
  const interMatch = blockText.match(/(?:Intermediate|Class\s*XII|12th|Senior\s+Secondary|Higher\s+Secondary)/i);
  if (interMatch) {
    const idx = blockText.indexOf(interMatch[0]);
    const slice = blockText.slice(idx, idx + 180);
    const before = blockText.slice(Math.max(0, idx - 90), idx);
    const pctMatch = slice.match(/Percentage\s*:?\s*(\d+(?:\.\d+)?)\s*%?/i) || slice.match(/(\d{2}(?:\.\d+)?)\s*%/);
    const percentage = pctMatch ? parseFloat(pctMatch[1]) : undefined;

    // Institution can appear right before "Intermediate" or right after "Percentage: XX -"
    const instAfter = slice.match(/(?:Percentage\s*:?\s*[\d.]+%?\s*[-–]?\s*)([A-Z][A-Za-z0-9\s.,&']+?(?:College|School|Academy|Vidyalaya|Institute)[A-Za-z\s.,]*)/i)?.[1];
    const instBefore = before.match(/([A-Z][A-Za-z0-9\s.,&']+?(?:College|School|Academy|Vidyalaya)[A-Za-z\s.,]*)$/)?.[1];
    const inst = cleanInst(instBefore || instAfter || "");

    results.push({
      degree: "Intermediate (Class XII)",
      institution: inst,
      branch: "",
      percentage,
    });
  }

  // 3. Matriculation (Class X / 10th)
  const matMatch = blockText.match(/(?:Matriculation|Class\s*X\b|10th|Secondary\s+School)/i);
  if (matMatch) {
    const idx = blockText.indexOf(matMatch[0]);
    const slice = blockText.slice(idx, idx + 180);
    const before = blockText.slice(Math.max(0, idx - 110), idx);
    const pctMatch = slice.match(/Percentage\s*:?\s*(\d+(?:\.\d+)?)\s*%?/i) || slice.match(/(\d{2}(?:\.\d+)?)\s*%/);
    const percentage = pctMatch ? parseFloat(pctMatch[1]) : undefined;

    const instBefore = before.match(/(?:[-–]\s*)?([A-Z][A-Za-z0-9\s.,&']+?(?:School|Academy|Vidyalaya|College)[A-Za-z\s.,]*)$/)?.[1];
    const instAfter = slice.match(/(?:Percentage\s*:?\s*[\d.]+%?\s*[-–]?\s*)([A-Z][A-Za-z0-9\s.,&']+?(?:School|Academy|Vidyalaya|College)[A-Za-z\s.,]*)/i)?.[1];
    const inst = cleanInst(instBefore || instAfter || "");

    results.push({
      degree: "Matriculation (Class X)",
      institution: inst,
      branch: "",
      percentage,
    });
  }

  return results.slice(0, 4);
}

function extractBranch(text: string): string {
  const match = text.match(/(?:computer science(?:\s+and\s+engineering)?|information technology|electronics(?:\s+and\s+communication)?|electrical(?:\s+engineering)?|mechanical(?:\s+engineering)?|civil(?:\s+engineering)?|chemical(?:\s+engineering)?|biotechnology|mathematics|physics|data science|artificial intelligence(?:\s+and\s+machine\s+learning)?)/i);
  return match?.[0]?.trim() || "";
}

// ── Certification extraction ─────────────────────────────────────────────────
function extractCertifications(lines: string[]): ParsedCertification[] {
  const results: ParsedCertification[] = [];
  const certSection = extractSection(lines, ["certification", "certificate", "courses", "credential"]);
  const pool = certSection.length > 0 ? certSection : lines;

  // Expand lines that contain multiple certs separated by "| Link", "\ Link", ") Link"
  const expanded: string[] = [];
  for (const raw of pool) {
    const normalized = raw
      .replace(/\\\(/g, "(")
      .replace(/\\\)/g, ")")
      .replace(/\\+\s*\|\s*Link\s*[-–]?\s*/gi, ") |SPLIT| ")
      .replace(/\)\s*\|\s*Link\s*[-–]?\s*/gi, ") |SPLIT| ")
      .replace(/\\+\s*Link\s*[-–]?\s*/gi, ") |SPLIT| ")
      .replace(/\)\s*Link\s*[-–]?\s*/gi, ") |SPLIT| ");
    for (const part of normalized.split("|SPLIT|")) {
      const t = part.replace(/^[•\-\*\s]+/, "").trim();
      if (t) expanded.push(t);
    }
  }

  for (const line of expanded) {
    if (line.length < 5 || line.length > 200) continue;
    if (/^(?:certificat(?:e|es|ions?)|courses|credentials|training)$/i.test(line)) continue;

    const lower = line.toLowerCase();

    // Match pattern: "Name (Issuer) Date" e.g. "Cloud Computing (NPTEL)"
    const parenMatch = line.match(/^(.+?)\s*\(([^)]+)\)\s*(.*)?$/);
    if (parenMatch) {
      const title  = parenMatch[1].replace(/^Link\s*/i, "").trim();
      const issuer = parenMatch[2].replace(/\\+$/g, "").trim();
      const rest   = parenMatch[3] || "";
      const year   = (rest + " " + line).match(/\b(20\d{2})\b/)?.[1];
      if (title.length > 3 && issuer.length > 1 && !/^certif/i.test(title)) {
        results.push({ title, issuer, year });
        if (results.length >= 10) break;
        continue;
      }
    }

    // Match pattern: "Name | Issuer  Date" e.g. "Cloud Computing | NPTEL  May' 25"
    const pipeMatch = line.match(/^(.+?)\s*\|\s*([A-Za-z0-9\s.&'-]+?)(?:\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*['’]?\s*\d{2,4}|\s+\d{4})?$/i);
    if (pipeMatch) {
      const title  = pipeMatch[1].trim();
      const issuer = pipeMatch[2].replace(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*['’]?\s*\d{2,4}.*$/i, "").trim();
      const year   = line.match(/\b(20\d{2})\b/)?.[1];
      if (title.length > 3 && issuer.length > 1 && !/^certif/i.test(title)) {
        results.push({ title, issuer, year });
        if (results.length >= 10) break;
        continue;
      }
    }

    const hasIssuer = CERT_ISSUERS.some(i => lower.includes(i));
    const hasCertWord = /certif|certified|credential|completion|course|training/i.test(line);
    if (!hasIssuer && !hasCertWord) continue;

    const year   = line.match(/\b(20\d{2})\b/)?.[1];
    const issuer = CERT_ISSUERS.find(i => lower.includes(i)) || "";

    const cleanTitle = line.replace(/\b20\d{2}\b/g, "").replace(/[-–|]/g, "").trim();
    if (cleanTitle.length > 3 && !/^certif/i.test(cleanTitle) && (issuer || hasCertWord)) {
      results.push({
        title:  cleanTitle,
        issuer: issuer ? issuer.charAt(0).toUpperCase() + issuer.slice(1) : "",
        year,
      });
    }

    if (results.length >= 10) break;
  }

  return results.filter(c => c.title.length > 3);
}

// ── Project extraction ───────────────────────────────────────────────────────
function extractProjects(lines: string[], skills: string[]): ParsedProject[] {
  const results: ParsedProject[] = [];
  const projSection = extractSection(lines, ["project"]);
  const pool = projSection.length > 0 ? projSection : lines;
  const fullText = lines.join(" ");
  const profileGithub = fullText.match(/https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9_-]+/i)?.[0];

  const datePattern = /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*['’]?\s*\d{2,4}\s*[-–]\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*['’]?\s*\d{2,4}|Present)|20\d{2}\s*[-–]\s*(?:20\d{2}|Present))/i;

  // Case A: Single-line merged PDF block (<= 2 lines in pool) with "Tech :" delimiters
  const blockText = pool.join(" ").replace(/\s+/g, " ").trim();
  if (pool.length <= 2 && /Tech\s*:/i.test(blockText)) {
    const projectRegex = /([A-Z][A-Za-z0-9\s\-–'&/]{2,80}?)(?::\s*\|\s*GitHub\s*[-–]?|\s*\|\s*GitHub\s*[-–]?)([\s\S]*?)Tech\s*:\s*((?:[A-Za-z0-9.+/#-]+(?:\s+[A-Za-z0-9.+/#-]+)?\s*,\s*)*[A-Za-z0-9.+/#-]+)/gi;
    let m: RegExpExecArray | null;
    while ((m = projectRegex.exec(blockText)) !== null && results.length < 6) {
      const rawTitle = m[1].replace(/^(?:.*?P\s*ROJECTS\s*)/i, "").trim();
      const bodyRaw = m[2].replace(/^[\s\-–:|]+/, "").trim();
      const techRaw = m[3].trim();

      const periodMatch = (rawTitle + " " + bodyRaw).match(datePattern);
      const period = periodMatch?.[0]?.trim();
      const cleanTitle = rawTitle.replace(datePattern, "").replace(/[:|\s]+$/, "").trim();

      // Split body into sentences: 1st sentence = description, remaining = Key Features
      const sentences = bodyRaw
        .replace(/\s+-\s+/g, "-")
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 10);

      const description = sentences[0] || bodyRaw.slice(0, 220);
      const features = sentences.slice(1, 6);

      const techFromLine = techRaw
        .split(/\s*,\s*/)
        .map((t) => t.trim())
        .filter((t) => t.length > 1 && t.length < 30);
      const techsFound = skills.filter((s) =>
        s.toLowerCase() !== "github" &&
        new RegExp(`\\b${escapeRegex(s)}\\b`, "i").test(techRaw + " " + bodyRaw)
      );
      const allTechs = [...new Set([...techFromLine, ...techsFound])];

      if (cleanTitle.length > 2) {
        results.push({
          title: cleanTitle,
          description,
          features,
          period,
          technologies: allTechs.slice(0, 8),
          url: profileGithub || undefined,
        });
      }
    }
    if (results.length > 0) return results;
  }

  // Case B: Line-by-line project parsing
  for (let i = 0; i < pool.length && results.length < 6; i++) {
    const line = pool[i].replace(/^[•\-\*]\s*/, "").trim();
    if (line.length < 4 || line.length > 140) continue;
    if (/^(?:projects?|work\s*experience|experience|portfolio)$/i.test(line)) continue;
    if (/^(?:tech(?:\s*stack)?|technologies|tools|skills\s*used|environment)\s*[:\-]/i.test(line)) continue;

    const isTitleLine = (/[-–|:]/.test(line) || datePattern.test(line)) && line.length < 120 && /[A-Z]/.test(line[0]);
    const isNameLine = /^[A-Z][A-Za-z0-9\s&/–-]+$/.test(line) && line.length > 4 && line.length < 75;
    if (!isTitleLine && !isNameLine) continue;

    const periodMatch = line.match(datePattern);
    const period = periodMatch?.[0]?.trim();
    const cleanTitle = line
      .replace(datePattern, "")
      .replace(/\s*\|\s*(?:GitHub|Git|Link|Live|Demo).*$/i, "")
      .replace(/[\s\-–|:]+$/, "")
      .trim();

    const descLines: string[] = [];
    const features: string[] = [];
    let techLine = "";
    let url = "";
    let lastIdx = i;

    for (let j = i + 1; j < Math.min(i + 12, pool.length); j++) {
      const rawDl = pool[j].trim();
      if (!rawDl) continue;
      const isBullet = /^[•\-\*◦▪]/.test(rawDl);
      const dl = rawDl.replace(/^[•\-\*◦▪]\s*/, "").trim();

      const ghMatch = rawDl.match(/https?:\/\/(?:www\.)?github\.com\/[^\s)]+/i);
      if (ghMatch && !url) url = ghMatch[0];

      if (/^(?:tech(?:\s*stack)?|technologies|tools)\s*[:\-]/i.test(dl)) {
        techLine = dl;
        lastIdx = j;
        break;
      }
      if (j > i + 1 && !isBullet && (datePattern.test(dl) || (/[-–|]/.test(dl) && /[A-Z]/.test(dl[0]) && dl.length < 95 && !dl.endsWith(".")))) {
        break;
      }
      if (dl.length > 10) {
        if (isBullet && descLines.length > 0) features.push(dl);
        else if (descLines.length === 0) descLines.push(dl);
        else features.push(dl);
        lastIdx = j;
      }
    }

    const description = descLines.join(" ").slice(0, 260);
    const techSource = [techLine, description, ...features, cleanTitle].join(" ");
    const techsFound = skills.filter(s => new RegExp(`\\b${escapeRegex(s)}\\b`, "i").test(techSource));
    const techMatch = techLine.match(/(?:tech(?:\s*stack)?|technologies|tools)\s*[:\-]\s*(.+)/i)?.[1] || "";
    const techFromLine = techMatch.split(/[,\s]+/).map(t => t.trim()).filter(t => t.length > 1);
    const allTechs = [...new Set([...techsFound, ...techFromLine])];

    if (cleanTitle && (description.length > 10 || features.length > 0 || allTechs.length > 0)) {
      results.push({
        title: cleanTitle,
        description: description || "",
        features: features.slice(0, 5),
        period,
        technologies: allTechs.slice(0, 8),
        url: url || profileGithub || undefined,
      });
      i = lastIdx;
    }
  }

  return results;
}

// ── Basic info extraction ────────────────────────────────────────────────────
function extractName(lines: string[]): string | undefined {
  // Name is usually in first 3 lines, all caps or title case, no special chars
  for (const line of lines.slice(0, 5)) {
    if (line.length < 3 || line.length > 50) continue;
    if (/^[A-Za-z]+(?: [A-Za-z]+){1,3}$/.test(line)) return line;
  }
  return undefined;
}

function extractEmail(text: string): string | undefined {
  return text.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/)?.[0];
}

function extractPhone(text: string): string | undefined {
  return text.match(/(?:\+91[\s\-]?)?[6-9]\d{9}/)?.[0];
}

function extractCGPA(text: string): number | undefined {
  return extractCGPAFromText(text);
}

function extractCGPAFromText(text: string): number | undefined {
  const m = text.match(/(?:cgpa|gpa|score)[:\s]*([0-9]+(?:\.[0-9]+)?)\s*(?:\/\s*10)?/i)
         || text.match(/([0-9]+\.[0-9]+)\s*(?:cgpa|gpa|\/\s*10)/i)
         || text.match(/([89]\.[0-9]+)/);
  if (m) {
    const v = parseFloat(m[1]);
    if (v >= 0 && v <= 10) return v;
  }
  return undefined;
}

// ── Section extractor ────────────────────────────────────────────────────────
function extractSection(lines: string[], keywords: string[]): string[] {
  const sectionHeaders = [
    "education","experience","project","certification","skill","achievement",
    "award","publication","language","hobby","interest","objective","summary",
    "contact","reference","declaration","training","course","volunteer",
  ];

  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    const lower = lines[i].toLowerCase();
    if (keywords.some(k => lower.includes(k)) && lines[i].length < 60) {
      start = i + 1;
      break;
    }
  }
  if (start === -1) return [];

  let end = lines.length;
  for (let i = start; i < lines.length; i++) {
    const lower = lines[i].toLowerCase();
    const isHeader = sectionHeaders.some(h => lower.includes(h) && lines[i].length < 60);
    if (isHeader && i > start) { end = i; break; }
  }

  return lines.slice(start, end);
}

// ── ATS scoring ───────────────────────────────────────────────────────────────
function computeATS(
  skills: string[],
  education: ParsedEducation[],
  certifications: ParsedCertification[],
  projects: ParsedProject[],
  text: string
) {
  // Technical Skills Coverage: based on number of skills found
  const techScore = Math.min(100, 40 + skills.length * 3);

  // Impact & Action Verbs
  const actionVerbs = ["developed","built","designed","implemented","optimized","reduced","increased",
    "created","deployed","managed","led","improved","automated","integrated","architected","launched"];
  const lowerText = text.toLowerCase();
  const verbCount = actionVerbs.filter(v => lowerText.includes(v)).length;
  const impactScore = Math.min(100, 30 + verbCount * 7);

  // ATS Formatting: check for sections present
  const sections = ["education","experience","skills","project","certif"];
  const sectionCount = sections.filter(s => lowerText.includes(s)).length;
  const formatScore = Math.min(100, 50 + sectionCount * 10);

  // Academic & Project Depth
  const cgpa = education[0]?.cgpa || 0;
  const cgpaScore = cgpa >= 9 ? 95 : cgpa >= 8 ? 85 : cgpa >= 7 ? 70 : cgpa >= 6 ? 55 : 40;
  const projectBonus = Math.min(20, projects.length * 5);
  const certBonus    = Math.min(10, certifications.length * 3);
  const depthScore   = Math.min(100, cgpaScore + projectBonus + certBonus);

  const atsScore = Math.round((techScore + impactScore + formatScore + depthScore) / 4);

  const breakdown = [
    { label: "Technical Skills Coverage", score: Math.round(techScore),  color: "bg-emerald-500" },
    { label: "Impact & Action Verbs",      score: Math.round(impactScore),color: "bg-amber-500"   },
    { label: "ATS Standard Formatting",    score: Math.round(formatScore),color: "bg-blue-500"    },
    { label: "Academic & Project Depth",   score: Math.round(depthScore), color: "bg-purple-500"  },
  ];

  const suggestions: { text: string; priority: "High" | "Medium" | "Low" }[] = [];

  if (verbCount < 4)
    suggestions.push({ text: "Add more action verbs (e.g., 'Reduced latency by 40%', 'Deployed to AWS').", priority: "High" });
  if (skills.length < 6)
    suggestions.push({ text: "List more technical skills relevant to your target roles.", priority: "High" });
  if (projects.length === 0)
    suggestions.push({ text: "Add at least 2–3 projects with tech stack and outcome metrics.", priority: "High" });
  if (!lowerText.includes("github") && !lowerText.includes("linkedin"))
    suggestions.push({ text: "Add your GitHub and LinkedIn profile URLs to the header.", priority: "Medium" });
  if (certifications.length === 0)
    suggestions.push({ text: "Include relevant certifications (AWS, Google, Coursera) to boost ATS score.", priority: "Medium" });
  if (impactScore < 60)
    suggestions.push({ text: "Quantify achievements: add numbers, percentages, and business impact.", priority: "High" });

  if (suggestions.length === 0)
    suggestions.push({ text: "Resume looks strong! Tailor the skills section to each job description for best results.", priority: "Low" });

  return { atsScore, breakdown, suggestions };
}

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
