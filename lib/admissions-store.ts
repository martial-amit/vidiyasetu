/**
 * Online admissions store. Public form on /admissions/[schoolSlug] writes
 * here; admin reviews, shortlists, and approves to convert into a real
 * Student record.
 *
 * Stages: SUBMITTED -> UNDER_REVIEW -> SHORTLISTED -> INTERVIEW_SCHEDULED ->
 *         (ACCEPTED or REJECTED) -> ENROLLED (after admin clicks "Convert").
 *
 * App fee is paid via the same Razorpay adapter as fees; this module only
 * tracks the paid/unpaid flag.
 */

export type AdmissionStage =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "SHORTLISTED"
  | "INTERVIEW_SCHEDULED"
  | "ACCEPTED"
  | "REJECTED"
  | "ENROLLED"
  | "WITHDRAWN";

export const ADMISSION_STAGES: { code: AdmissionStage; label: string; tone: string; order: number }[] = [
  { code: "SUBMITTED", label: "Submitted", tone: "bg-blue-500/10 text-blue-700 border-blue-500/20", order: 0 },
  { code: "UNDER_REVIEW", label: "Under review", tone: "bg-amber-500/10 text-amber-700 border-amber-500/20", order: 1 },
  { code: "SHORTLISTED", label: "Shortlisted", tone: "bg-violet-500/10 text-violet-700 border-violet-500/20", order: 2 },
  { code: "INTERVIEW_SCHEDULED", label: "Interview", tone: "bg-cyan-500/10 text-cyan-700 border-cyan-500/20", order: 3 },
  { code: "ACCEPTED", label: "Accepted", tone: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20", order: 4 },
  { code: "ENROLLED", label: "Enrolled", tone: "bg-emerald-600/10 text-emerald-800 border-emerald-600/20", order: 5 },
  { code: "REJECTED", label: "Rejected", tone: "bg-rose-500/10 text-rose-700 border-rose-500/20", order: 6 },
  { code: "WITHDRAWN", label: "Withdrawn", tone: "bg-slate-500/10 text-slate-700 border-slate-500/20", order: 7 },
];

export interface AdmissionDocument {
  id: string;
  label: string;
  fileName: string;
  /** simulated upload — data: URL or remote URL once S3 is wired */
  url: string;
  uploadedAt: string;
}

export interface AdmissionApplicationDTO {
  id: string;
  applicationNo: string;
  /** Public-facing token used in the parent's status link */
  token: string;
  child: {
    firstName: string;
    lastName: string;
    dob: string;
    gender: "MALE" | "FEMALE" | "OTHER";
    bloodGroup?: string;
    aadhaarLast4?: string;
    previousSchool?: string;
    previousClass?: string;
  };
  applyingFor: {
    grade: number;
    academicYear: string;
  };
  parent: {
    fatherName: string;
    motherName: string;
    primaryPhone: string;
    altPhone?: string;
    email: string;
    occupation?: string;
    address: string;
    city: string;
    pincode: string;
  };
  documents: AdmissionDocument[];
  appFee: {
    amountPaise: number;
    paid: boolean;
    paidAt?: string;
    paymentRef?: string;
  };
  stage: AdmissionStage;
  notes?: string;
  interviewSlot?: { dateISO: string; venue: string };
  history: { at: string; stage: AdmissionStage; note?: string }[];
  submittedAt: string;
  updatedAt: string;
  source: "PUBLIC_FORM" | "ADMIN_ENTRY";
}

export interface PublicSchoolDTO {
  slug: string;
  name: string;
  city: string;
  address: string;
  primaryColor: string;
  appFeePaise: number;
  acceptingForGrades: number[];
  academicYear: string;
  brochureUrl?: string;
  motto?: string;
  established?: number;
}

export const PUBLIC_SCHOOLS: PublicSchoolDTO[] = [
  {
    slug: "dav-ludhiana",
    name: "DAV Public School",
    city: "Ludhiana, Punjab",
    address: "Pakhowal Road, Ludhiana, Punjab 141008",
    primaryColor: "#2563EB",
    appFeePaise: 50000, // ₹500
    acceptingForGrades: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11],
    academicYear: "2026-27",
    motto: "Vidya Dadati Vinayam",
    established: 1962,
  },
  {
    slug: "sunrise-pune",
    name: "Sunrise Public School",
    city: "Pune, Maharashtra",
    address: "Baner Road, Pune, Maharashtra 411045",
    primaryColor: "#10B981",
    appFeePaise: 75000, // ₹750
    acceptingForGrades: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11],
    academicYear: "2026-27",
    motto: "Excellence with Integrity",
    established: 1998,
  },
];

const applications: AdmissionApplicationDTO[] = [];

const id = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;
const now = () => new Date().toISOString();

function makeApplicationNo() {
  const yr = new Date().getFullYear().toString().slice(-2);
  const seq = (applications.length + 1).toString().padStart(4, "0");
  return `APP${yr}${seq}`;
}

function makeToken() {
  return Math.random().toString(36).slice(2, 12).toUpperCase();
}

// ---------- bootstrap with realistic demo applications ----------

function bootstrap() {
  if (applications.length > 0) return;

  const FIRST_M = ["Aarav", "Vihaan", "Rohan", "Kabir", "Ishaan", "Arjun"];
  const FIRST_F = ["Aanya", "Diya", "Saanvi", "Myra", "Anika", "Ishita"];
  const SUR = ["Sharma", "Verma", "Singh", "Gupta", "Aggarwal", "Kapoor"];

  const seed = [
    { stage: "SUBMITTED" as AdmissionStage, daysAgo: 0, paid: true },
    { stage: "SUBMITTED" as AdmissionStage, daysAgo: 1, paid: false },
    { stage: "UNDER_REVIEW" as AdmissionStage, daysAgo: 3, paid: true },
    { stage: "UNDER_REVIEW" as AdmissionStage, daysAgo: 4, paid: true },
    { stage: "SHORTLISTED" as AdmissionStage, daysAgo: 6, paid: true },
    { stage: "SHORTLISTED" as AdmissionStage, daysAgo: 7, paid: true },
    { stage: "INTERVIEW_SCHEDULED" as AdmissionStage, daysAgo: 10, paid: true },
    { stage: "ACCEPTED" as AdmissionStage, daysAgo: 14, paid: true },
    { stage: "REJECTED" as AdmissionStage, daysAgo: 12, paid: true },
    { stage: "ENROLLED" as AdmissionStage, daysAgo: 20, paid: true },
  ];

  seed.forEach((s, i) => {
    const isMale = i % 2 === 0;
    const first = (isMale ? FIRST_M : FIRST_F)[i % 6]!;
    const last = SUR[i % SUR.length]!;
    const submitted = new Date(Date.now() - s.daysAgo * 86400000);
    const grade = [1, 2, 3, 5, 6, 8, 9, 11][i % 8]!;
    const history: AdmissionApplicationDTO["history"] = [
      { at: submitted.toISOString(), stage: "SUBMITTED" },
    ];
    if (s.stage !== "SUBMITTED") {
      const reviewedAt = new Date(submitted.getTime() + 86400000);
      history.push({ at: reviewedAt.toISOString(), stage: "UNDER_REVIEW", note: "Initial document review complete" });
    }
    if (["SHORTLISTED", "INTERVIEW_SCHEDULED", "ACCEPTED", "ENROLLED"].includes(s.stage)) {
      const t = new Date(submitted.getTime() + 2 * 86400000);
      history.push({ at: t.toISOString(), stage: "SHORTLISTED" });
    }
    if (["INTERVIEW_SCHEDULED", "ACCEPTED", "ENROLLED"].includes(s.stage)) {
      const t = new Date(submitted.getTime() + 4 * 86400000);
      history.push({ at: t.toISOString(), stage: "INTERVIEW_SCHEDULED" });
    }
    if (s.stage === "ACCEPTED" || s.stage === "ENROLLED") {
      const t = new Date(submitted.getTime() + 8 * 86400000);
      history.push({ at: t.toISOString(), stage: "ACCEPTED", note: "Excellent interview performance" });
    }
    if (s.stage === "ENROLLED") {
      const t = new Date(submitted.getTime() + 14 * 86400000);
      history.push({ at: t.toISOString(), stage: "ENROLLED" });
    }
    if (s.stage === "REJECTED") {
      const t = new Date(submitted.getTime() + 5 * 86400000);
      history.push({ at: t.toISOString(), stage: "REJECTED", note: "Class capacity reached" });
    }

    applications.push({
      id: id("apl"),
      applicationNo: `APP26${String(i + 1).padStart(4, "0")}`,
      token: makeToken(),
      child: {
        firstName: first,
        lastName: last,
        dob: new Date(2026 - grade - 6, (i * 3) % 12, ((i * 7) % 27) + 1).toISOString(),
        gender: isMale ? "MALE" : "FEMALE",
        bloodGroup: ["A+", "B+", "O+", "AB+"][i % 4],
        previousSchool: i % 2 === 0 ? "Little Stars Pre-School" : "Sunshine Academy",
        previousClass: grade > 1 ? `Grade ${grade - 1}` : undefined,
      },
      applyingFor: {
        grade,
        academicYear: "2026-27",
      },
      parent: {
        fatherName: `${pickName()} ${last}`,
        motherName: `${pickName(true)} ${last}`,
        primaryPhone: `98765${String(10000 + i * 137).slice(0, 5)}`,
        email: `parent.${first.toLowerCase()}@example.com`,
        occupation: ["Engineer", "Doctor", "Business Owner", "Teacher", "Govt. Officer"][i % 5],
        address: `H.No. ${100 + i * 13}, Sector ${(i % 9) + 1}`,
        city: i % 2 === 0 ? "Ludhiana" : "Pune",
        pincode: i % 2 === 0 ? "141008" : "411045",
      },
      documents: [
        { id: id("doc"), label: "Birth Certificate", fileName: "birth-cert.pdf", url: "#", uploadedAt: submitted.toISOString() },
        { id: id("doc"), label: "Aadhaar Card", fileName: "aadhaar.pdf", url: "#", uploadedAt: submitted.toISOString() },
        { id: id("doc"), label: "Previous Report Card", fileName: "report-card.pdf", url: "#", uploadedAt: submitted.toISOString() },
        ...(i % 3 === 0 ? [{ id: id("doc"), label: "Photo", fileName: "photo.jpg", url: "#", uploadedAt: submitted.toISOString() }] : []),
      ],
      appFee: {
        amountPaise: 50000,
        paid: s.paid,
        paidAt: s.paid ? submitted.toISOString() : undefined,
        paymentRef: s.paid ? `pay_demo_${id("rzp").replace("rzp_", "")}` : undefined,
      },
      stage: s.stage,
      interviewSlot:
        s.stage === "INTERVIEW_SCHEDULED" || s.stage === "ACCEPTED" || s.stage === "ENROLLED"
          ? { dateISO: new Date(Date.now() + 3 * 86400000).toISOString(), venue: "School Auditorium" }
          : undefined,
      history,
      submittedAt: submitted.toISOString(),
      updatedAt: history[history.length - 1]?.at ?? submitted.toISOString(),
      source: "PUBLIC_FORM",
    });
  });
}

const NAMES_M = ["Rajesh", "Sanjay", "Vikram", "Amit", "Suresh", "Anil"];
const NAMES_F = ["Priya", "Sunita", "Anjali", "Kavita", "Rashmi", "Meera"];
function pickName(female = false) {
  const list = female ? NAMES_F : NAMES_M;
  return list[Math.floor(Math.random() * list.length)]!;
}

// ---------- queries ----------

export function getPublicSchool(slug: string): PublicSchoolDTO | null {
  return PUBLIC_SCHOOLS.find((s) => s.slug === slug) ?? null;
}

export function listApplications(filter?: {
  stage?: AdmissionStage | "all";
  grade?: number;
  search?: string;
}): AdmissionApplicationDTO[] {
  bootstrap();
  let rows = applications.slice();
  if (filter?.stage && filter.stage !== "all") rows = rows.filter((a) => a.stage === filter.stage);
  if (filter?.grade != null) rows = rows.filter((a) => a.applyingFor.grade === filter.grade);
  if (filter?.search) {
    const q = filter.search.trim().toLowerCase();
    rows = rows.filter(
      (a) =>
        a.applicationNo.toLowerCase().includes(q) ||
        `${a.child.firstName} ${a.child.lastName}`.toLowerCase().includes(q) ||
        a.parent.primaryPhone.includes(q) ||
        a.parent.email.toLowerCase().includes(q)
    );
  }
  return rows.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

export function getApplication(id: string): AdmissionApplicationDTO | null {
  bootstrap();
  return applications.find((a) => a.id === id) ?? null;
}

export function getApplicationByToken(token: string): AdmissionApplicationDTO | null {
  bootstrap();
  return applications.find((a) => a.token === token) ?? null;
}

export function getApplicationStats() {
  bootstrap();
  const stats: Record<AdmissionStage | "TOTAL", number> = {
    TOTAL: applications.length,
    SUBMITTED: 0,
    UNDER_REVIEW: 0,
    SHORTLISTED: 0,
    INTERVIEW_SCHEDULED: 0,
    ACCEPTED: 0,
    ENROLLED: 0,
    REJECTED: 0,
    WITHDRAWN: 0,
  };
  applications.forEach((a) => {
    stats[a.stage]++;
  });
  return stats;
}

// ---------- mutations ----------

export interface AdmissionFormInput {
  child: AdmissionApplicationDTO["child"];
  applyingFor: AdmissionApplicationDTO["applyingFor"];
  parent: AdmissionApplicationDTO["parent"];
  documents: Omit<AdmissionDocument, "id" | "uploadedAt">[];
  appFeePaise: number;
}

export function submitApplication(input: AdmissionFormInput): AdmissionApplicationDTO {
  bootstrap();
  const application: AdmissionApplicationDTO = {
    id: id("apl"),
    applicationNo: makeApplicationNo(),
    token: makeToken(),
    child: input.child,
    applyingFor: input.applyingFor,
    parent: input.parent,
    documents: input.documents.map((d) => ({
      ...d,
      id: id("doc"),
      uploadedAt: now(),
    })),
    appFee: {
      amountPaise: input.appFeePaise,
      paid: false,
    },
    stage: "SUBMITTED",
    history: [{ at: now(), stage: "SUBMITTED" }],
    submittedAt: now(),
    updatedAt: now(),
    source: "PUBLIC_FORM",
  };
  applications.unshift(application);
  return application;
}

export function markAppFeePaid(applicationId: string, paymentRef: string): AdmissionApplicationDTO | null {
  const app = applications.find((a) => a.id === applicationId);
  if (!app) return null;
  app.appFee = { ...app.appFee, paid: true, paidAt: now(), paymentRef };
  app.updatedAt = now();
  return app;
}

export function moveApplicationStage(
  applicationId: string,
  newStage: AdmissionStage,
  note?: string
): AdmissionApplicationDTO | null {
  const app = applications.find((a) => a.id === applicationId);
  if (!app) return null;
  app.stage = newStage;
  app.history.push({ at: now(), stage: newStage, note });
  app.updatedAt = now();
  return app;
}

export function scheduleInterview(applicationId: string, dateISO: string, venue: string) {
  const app = applications.find((a) => a.id === applicationId);
  if (!app) return null;
  app.interviewSlot = { dateISO, venue };
  return moveApplicationStage(applicationId, "INTERVIEW_SCHEDULED", `Interview scheduled at ${venue}`);
}

export function setApplicationNotes(applicationId: string, notes: string) {
  const app = applications.find((a) => a.id === applicationId);
  if (!app) return null;
  app.notes = notes;
  app.updatedAt = now();
  return app;
}
