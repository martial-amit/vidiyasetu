/**
 * No-Due Clearance store. Tracks pending dues across departments per student
 * and the clearance request that ties them together. Critical for colleges
 * (and many schools) at year-end / before transcript / TC issue.
 *
 * Departments contribute dues independently:
 *   FEES     — outstanding tuition / lab / exam fees (synthesised from fees-store)
 *   LIBRARY  — book fines, unreturned books
 *   HOSTEL   — mess dues, room damages
 *   LAB      — equipment damage / late return
 *   SPORTS   — kit deposits, club fees
 *   TRANSPORT — bus pass dues
 *   OTHER    — canteen credits, misc
 *
 * Once every department signs off (status = CLEARED), the request is marked
 * CLEARED and a No-Due Certificate is issued.
 *
 * Mock-backed; same shape will move to Prisma when the back-end migration
 * lands.
 */

import { listStudents, getStudent } from "./mock-store";
import type { StudentDTO } from "./domain";

export type DueDepartment =
  | "FEES"
  | "LIBRARY"
  | "HOSTEL"
  | "LAB"
  | "SPORTS"
  | "TRANSPORT"
  | "OTHER";

export type DueStatus = "PENDING" | "PAID" | "WAIVED";
export type ClearanceStatus = "DRAFT" | "PENDING" | "PARTIAL" | "CLEARED" | "REJECTED";

export interface DueItem {
  id: string;
  studentId: string;
  department: DueDepartment;
  description: string;
  amount: number; // paise — 0 means non-monetary (e.g., unreturned book)
  status: DueStatus;
  raisedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface DepartmentClearance {
  department: DueDepartment;
  status: "PENDING" | "CLEARED" | "REJECTED";
  clearedBy?: string;
  clearedAt?: string;
  note?: string;
}

export interface ClearanceRequest {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  reason: "TC" | "TRANSCRIPT" | "YEAR_END" | "OTHER";
  reasonNote?: string;
  status: ClearanceStatus;
  certificateNo?: string;
  createdAt: string;
  updatedAt: string;
  departments: DepartmentClearance[];
}

export const ALL_DEPARTMENTS: DueDepartment[] = [
  "FEES",
  "LIBRARY",
  "HOSTEL",
  "LAB",
  "SPORTS",
  "TRANSPORT",
  "OTHER",
];

export const DEPARTMENT_LABEL: Record<DueDepartment, string> = {
  FEES: "Fees",
  LIBRARY: "Library",
  HOSTEL: "Hostel",
  LAB: "Lab",
  SPORTS: "Sports & clubs",
  TRANSPORT: "Transport",
  OTHER: "Other",
};

export const REASON_LABEL: Record<ClearanceRequest["reason"], string> = {
  TC: "Transfer Certificate",
  TRANSCRIPT: "Transcript / mark sheet",
  YEAR_END: "Year-end clearance",
  OTHER: "Other",
};

// ---- Seed data ---------------------------------------------------------

function makeId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

const DUES: DueItem[] = [];
const REQUESTS: ClearanceRequest[] = [];

function seed() {
  if (DUES.length > 0 || REQUESTS.length > 0) return;
  const students = listStudents({ pageSize: 8 }).rows;
  if (students.length === 0) return;

  // Spread dues across the first few students so the demo has variety.
  const samples: { studentIdx: number; items: Omit<DueItem, "id" | "studentId" | "raisedAt" | "status">[] }[] = [
    {
      studentIdx: 0,
      items: [
        { department: "LIBRARY", description: "Unreturned book: Linear Algebra (Strang)", amount: 25000 },
        { department: "LIBRARY", description: "Late return fine — 12 days × ₹5", amount: 6000 },
      ],
    },
    {
      studentIdx: 1,
      items: [
        { department: "HOSTEL", description: "Mess dues — March", amount: 480000 },
        { department: "LAB", description: "Broken beaker (Chemistry)", amount: 35000 },
      ],
    },
    {
      studentIdx: 2,
      items: [{ department: "TRANSPORT", description: "Bus pass — April", amount: 150000 }],
    },
    {
      studentIdx: 3,
      items: [
        { department: "SPORTS", description: "Football kit deposit", amount: 80000 },
        { department: "OTHER", description: "Canteen credit overdue", amount: 22000 },
      ],
    },
  ];

  for (const s of samples) {
    const student = students[s.studentIdx];
    if (!student) continue;
    for (const item of s.items) {
      DUES.push({
        id: makeId("due"),
        studentId: student.id,
        status: "PENDING",
        raisedAt: new Date().toISOString(),
        ...item,
      });
    }
  }

  // Pre-create one PENDING clearance request for student 0 so the admin
  // page has something to triage on first load.
  const first = students[0];
  if (first) {
    REQUESTS.push({
      id: makeId("clear"),
      studentId: first.id,
      studentName: first.fullName,
      className: first.className ?? "—",
      reason: "TRANSCRIPT",
      reasonNote: "Final-year transcript request",
      status: "PARTIAL",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
      updatedAt: new Date().toISOString(),
      departments: ALL_DEPARTMENTS.map((d) => ({
        department: d,
        status: d === "FEES" || d === "HOSTEL" || d === "LAB" ? "CLEARED" : "PENDING",
        clearedBy: d === "FEES" || d === "HOSTEL" || d === "LAB" ? "Admin Office" : undefined,
        clearedAt: d === "FEES" || d === "HOSTEL" || d === "LAB" ? new Date().toISOString() : undefined,
      })),
    });
  }
}

seed();

// ---- Read API -----------------------------------------------------------

export function listDuesForStudent(studentId: string): DueItem[] {
  return DUES.filter((d) => d.studentId === studentId).sort((a, b) => a.department.localeCompare(b.department));
}

export interface StudentDuesSummary {
  student: StudentDTO;
  total: number; // paise — only PENDING
  byDepartment: { department: DueDepartment; count: number; amount: number }[];
  hasOpen: boolean;
}

export function summariseStudentDues(studentId: string): StudentDuesSummary | null {
  const student = getStudent(studentId);
  if (!student) return null;
  const dues = listDuesForStudent(studentId).filter((d) => d.status === "PENDING");
  const byDepartment: StudentDuesSummary["byDepartment"] = [];
  for (const d of ALL_DEPARTMENTS) {
    const items = dues.filter((x) => x.department === d);
    if (items.length === 0) continue;
    byDepartment.push({
      department: d,
      count: items.length,
      amount: items.reduce((s, x) => s + x.amount, 0),
    });
  }
  const total = dues.reduce((s, x) => s + x.amount, 0);
  return { student, total, byDepartment, hasOpen: dues.length > 0 };
}

export function listAllDuesSummary(): StudentDuesSummary[] {
  const out: StudentDuesSummary[] = [];
  // Only include students who have at least one due
  const studentIds = Array.from(new Set(DUES.map((d) => d.studentId)));
  for (const id of studentIds) {
    const summary = summariseStudentDues(id);
    if (summary) out.push(summary);
  }
  return out.sort((a, b) => b.total - a.total);
}

export function listClearanceRequests(filter?: ClearanceStatus): ClearanceRequest[] {
  return REQUESTS
    .filter((r) => !filter || r.status === filter)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getClearanceRequest(id: string): ClearanceRequest | undefined {
  return REQUESTS.find((r) => r.id === id);
}

export function getOpenRequestForStudent(studentId: string): ClearanceRequest | undefined {
  return REQUESTS.find(
    (r) => r.studentId === studentId && r.status !== "CLEARED" && r.status !== "REJECTED"
  );
}

// ---- Write API ----------------------------------------------------------

export function payDue(id: string, by = "Admin Office"): DueItem | null {
  const due = DUES.find((d) => d.id === id);
  if (!due || due.status !== "PENDING") return null;
  due.status = "PAID";
  due.resolvedAt = new Date().toISOString();
  due.resolvedBy = by;
  return due;
}

export function waiveDue(id: string, by = "Admin Office"): DueItem | null {
  const due = DUES.find((d) => d.id === id);
  if (!due || due.status !== "PENDING") return null;
  due.status = "WAIVED";
  due.resolvedAt = new Date().toISOString();
  due.resolvedBy = by;
  return due;
}

export function raiseDue(input: Omit<DueItem, "id" | "raisedAt" | "status" | "resolvedAt" | "resolvedBy">): DueItem {
  const due: DueItem = {
    ...input,
    id: makeId("due"),
    status: "PENDING",
    raisedAt: new Date().toISOString(),
  };
  DUES.push(due);
  return due;
}

export function createClearanceRequest(input: {
  studentId: string;
  reason: ClearanceRequest["reason"];
  reasonNote?: string;
}): ClearanceRequest | null {
  const student = getStudent(input.studentId);
  if (!student) return null;
  // Auto-clear departments that have no pending dues; leave others PENDING.
  const summary = summariseStudentDues(input.studentId);
  const pendingDepts = new Set(summary?.byDepartment.map((b) => b.department) ?? []);
  const departments: DepartmentClearance[] = ALL_DEPARTMENTS.map((d) => ({
    department: d,
    status: pendingDepts.has(d) ? "PENDING" : "CLEARED",
    clearedBy: pendingDepts.has(d) ? undefined : "Auto (no dues)",
    clearedAt: pendingDepts.has(d) ? undefined : new Date().toISOString(),
  }));
  const allClear = departments.every((d) => d.status === "CLEARED");
  const req: ClearanceRequest = {
    id: makeId("clear"),
    studentId: student.id,
    studentName: student.fullName,
    className: student.className ?? "—",
    reason: input.reason,
    reasonNote: input.reasonNote,
    status: allClear ? "CLEARED" : "PARTIAL",
    certificateNo: allClear ? generateCertificateNo() : undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    departments,
  };
  REQUESTS.push(req);
  return req;
}

export function setDepartmentStatus(
  requestId: string,
  department: DueDepartment,
  status: "PENDING" | "CLEARED" | "REJECTED",
  by = "Admin Office",
  note?: string
): ClearanceRequest | null {
  const req = REQUESTS.find((r) => r.id === requestId);
  if (!req) return null;
  const dept = req.departments.find((d) => d.department === department);
  if (!dept) return null;
  dept.status = status;
  dept.clearedBy = status === "CLEARED" ? by : undefined;
  dept.clearedAt = status === "CLEARED" ? new Date().toISOString() : undefined;
  dept.note = note;
  req.updatedAt = new Date().toISOString();

  // Recompute overall status.
  if (req.departments.some((d) => d.status === "REJECTED")) {
    req.status = "REJECTED";
    req.certificateNo = undefined;
  } else if (req.departments.every((d) => d.status === "CLEARED")) {
    req.status = "CLEARED";
    if (!req.certificateNo) req.certificateNo = generateCertificateNo();
  } else if (req.departments.some((d) => d.status === "CLEARED")) {
    req.status = "PARTIAL";
    req.certificateNo = undefined;
  } else {
    req.status = "PENDING";
    req.certificateNo = undefined;
  }
  return req;
}

function generateCertificateNo(): string {
  const yr = new Date().getFullYear().toString().slice(-2);
  const seq = (REQUESTS.filter((r) => r.certificateNo).length + 1).toString().padStart(4, "0");
  return `NDC/${yr}/${seq}`;
}
