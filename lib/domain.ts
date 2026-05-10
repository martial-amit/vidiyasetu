/**
 * Domain DTOs the UI consumes. We deliberately do NOT export Prisma types to
 * the client — these are the shapes the React Query layer + server actions
 * speak. Mirrors the seed file structure.
 */

export type Status = "active" | "inactive";

export interface ClassDTO {
  id: string;
  name: string;
  grade: number;
  section: string;
  classTeacherId: string | null;
  classTeacherName: string | null;
  classTeacherAvatar: string | null;
  studentCount: number;
  subjects: { id: string; code: string; name: string }[];
  createdAt: string;
}

export interface SubjectDTO {
  id: string;
  code: string;
  name: string;
}

export interface ParentDTO {
  id: string;
  name: string;
  phone: string;
  relation: "FATHER" | "MOTHER" | "GUARDIAN";
  isPrimary: boolean;
}

export interface StudentDTO {
  id: string;
  admissionNo: string;
  rollNo: string | null;
  firstName: string;
  lastName: string | null;
  fullName: string;
  classId: string | null;
  className: string | null;
  classGrade: number | null;
  classSection: string | null;
  gender: "MALE" | "FEMALE" | "OTHER" | null;
  dob: string | null; // ISO
  bloodGroup: string | null;
  avatarUrl: string | null;
  phone: string | null;
  address: string | null;
  status: Status;
  joinedAt: string;
  parents: ParentDTO[];
  // Aggregates for list views (precomputed for perf)
  attendancePct: number; // 0..100
  feeStatus: "paid" | "pending" | "partial" | "overdue";
  lastMarksPct: number;
}

export interface TeacherDTO {
  id: string;
  userId: string;
  firstName: string;
  lastName: string | null;
  fullName: string;
  email: string | null;
  phone: string | null;
  avatarUrl: string | null;
  employeeId: string | null;
  designation: string | null;
  qualification: string | null;
  joinedAt: string;
  subjects: { id: string; code: string; name: string }[];
  classes: { id: string; name: string; isClassTeacher: boolean }[];
  homeworkCount: number;
  attendanceMarkedCount: number;
}

export type StudentInput = {
  firstName: string;
  lastName?: string;
  classId: string | null;
  rollNo?: string;
  admissionNo: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  dob?: string;
  bloodGroup?: string;
  avatarUrl?: string;
  phone?: string;
  address?: string;
  joinedAt?: string;
  parents: Array<{
    name: string;
    phone: string;
    relation: "FATHER" | "MOTHER" | "GUARDIAN";
    isPrimary?: boolean;
  }>;
};

export type ClassInput = {
  name: string;
  grade: number;
  section: string;
  classTeacherId?: string | null;
  subjectIds: string[];
};

export type TeacherInput = {
  firstName: string;
  lastName?: string;
  email?: string;
  phone: string;
  employeeId?: string;
  designation?: string;
  qualification?: string;
  joinedAt?: string;
  subjectIds: string[];
  classIds: string[];
  avatarUrl?: string;
};
