/**
 * Staff & payroll store. Covers non-teaching staff (admin, finance, peon,
 * driver, security, librarian, lab attendant) plus the teaching faculty
 * salary details. Salary is stored in paise; payslip generation is a
 * roadmap item.
 */

export type StaffRole =
  | "PRINCIPAL"
  | "VICE_PRINCIPAL"
  | "TEACHER"
  | "ACCOUNTANT"
  | "ADMIN_OFFICER"
  | "LIBRARIAN"
  | "LAB_ATTENDANT"
  | "PE_INSTRUCTOR"
  | "DRIVER"
  | "SECURITY"
  | "PEON"
  | "CLEANER";

export interface StaffMemberDTO {
  id: string;
  fullName: string;
  role: StaffRole;
  designation: string;
  employeeId: string;
  phone: string;
  email?: string;
  joinedAt: string;
  monthlySalaryPaise: number;
  bankAccountLast4?: string;
  panMasked?: string; // e.g. "ABCDE1234F" -> "ABCDE****F"
  active: boolean;
  avatarUrl?: string;
}

export type PayrollStatus = "DRAFT" | "PROCESSED" | "PAID";

export interface PayrollRunDTO {
  id: string;
  monthIso: string; // YYYY-MM
  status: PayrollStatus;
  totalGrossPaise: number;
  totalNetPaise: number;
  staffCount: number;
  processedAt?: string;
  paidAt?: string;
}

const dicebear = (seed: string) =>
  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;

const STAFF: StaffMemberDTO[] = [
  { id: "stf_1", fullName: "Dr. Anand Kumar", role: "PRINCIPAL", designation: "Principal", employeeId: "EMP001", phone: "9876500001", email: "principal@dav.example", joinedAt: "2018-04-01", monthlySalaryPaise: 12000000, bankAccountLast4: "4521", panMasked: "ABCDE****F", active: true, avatarUrl: dicebear("anand") },
  { id: "stf_2", fullName: "Mrs. Rekha Mehta", role: "VICE_PRINCIPAL", designation: "Vice Principal", employeeId: "EMP002", phone: "9876500002", email: "vp@dav.example", joinedAt: "2019-04-01", monthlySalaryPaise: 9500000, bankAccountLast4: "8832", active: true, avatarUrl: dicebear("rekha") },
  { id: "stf_3", fullName: "Sunita Sharma", role: "TEACHER", designation: "Senior Teacher (Math)", employeeId: "EMP101", phone: "9876500003", joinedAt: "2018-06-15", monthlySalaryPaise: 6500000, active: true, avatarUrl: dicebear("sunita") },
  { id: "stf_4", fullName: "Ramesh Verma", role: "TEACHER", designation: "Teacher (English)", employeeId: "EMP102", phone: "9876500004", joinedAt: "2019-06-15", monthlySalaryPaise: 5500000, active: true, avatarUrl: dicebear("ramesh") },
  { id: "stf_5", fullName: "Anjali Kapoor", role: "TEACHER", designation: "HOD Science", employeeId: "EMP103", phone: "9876500005", joinedAt: "2020-06-15", monthlySalaryPaise: 7500000, active: true, avatarUrl: dicebear("anjali") },
  { id: "stf_6", fullName: "Vikram Singh", role: "TEACHER", designation: "Teacher (CS, SST)", employeeId: "EMP104", phone: "9876500006", joinedAt: "2021-06-15", monthlySalaryPaise: 5000000, active: true, avatarUrl: dicebear("vikram") },
  { id: "stf_7", fullName: "Suresh Gupta", role: "ACCOUNTANT", designation: "Senior Accountant", employeeId: "EMP201", phone: "9876500007", joinedAt: "2019-04-01", monthlySalaryPaise: 4500000, active: true, avatarUrl: dicebear("suresh") },
  { id: "stf_8", fullName: "Manju Bhatia", role: "ADMIN_OFFICER", designation: "Front Office", employeeId: "EMP202", phone: "9876500008", joinedAt: "2020-04-01", monthlySalaryPaise: 3500000, active: true, avatarUrl: dicebear("manju") },
  { id: "stf_9", fullName: "Geeta Devi", role: "LIBRARIAN", designation: "Librarian", employeeId: "EMP301", phone: "9876500009", joinedAt: "2018-07-01", monthlySalaryPaise: 3800000, active: true, avatarUrl: dicebear("geeta") },
  { id: "stf_10", fullName: "Rajesh Yadav", role: "LAB_ATTENDANT", designation: "Lab Assistant", employeeId: "EMP302", phone: "9876500010", joinedAt: "2022-06-01", monthlySalaryPaise: 2500000, active: true, avatarUrl: dicebear("rajesh") },
  { id: "stf_11", fullName: "Mohan Lal", role: "PE_INSTRUCTOR", designation: "PE Coach", employeeId: "EMP103-A", phone: "9876500011", joinedAt: "2019-07-01", monthlySalaryPaise: 4500000, active: true, avatarUrl: dicebear("mohan") },
  { id: "stf_12", fullName: "Karam Singh", role: "DRIVER", designation: "Bus Driver - Route 1", employeeId: "EMP401", phone: "9876500012", joinedAt: "2017-04-01", monthlySalaryPaise: 2000000, active: true, avatarUrl: dicebear("karam") },
  { id: "stf_13", fullName: "Ramu Pal", role: "DRIVER", designation: "Bus Driver - Route 2", employeeId: "EMP402", phone: "9876500013", joinedAt: "2020-04-01", monthlySalaryPaise: 1900000, active: true, avatarUrl: dicebear("ramu") },
  { id: "stf_14", fullName: "Bhola Singh", role: "SECURITY", designation: "Day Guard", employeeId: "EMP501", phone: "9876500014", joinedAt: "2018-04-01", monthlySalaryPaise: 1500000, active: true, avatarUrl: dicebear("bhola") },
  { id: "stf_15", fullName: "Hari Lal", role: "SECURITY", designation: "Night Guard", employeeId: "EMP502", phone: "9876500015", joinedAt: "2019-04-01", monthlySalaryPaise: 1500000, active: true, avatarUrl: dicebear("hari") },
  { id: "stf_16", fullName: "Sita Devi", role: "PEON", designation: "Peon", employeeId: "EMP601", phone: "9876500016", joinedAt: "2018-04-01", monthlySalaryPaise: 1200000, active: true, avatarUrl: dicebear("sita") },
  { id: "stf_17", fullName: "Lakshmi Kumari", role: "CLEANER", designation: "Housekeeping", employeeId: "EMP701", phone: "9876500017", joinedAt: "2019-04-01", monthlySalaryPaise: 1100000, active: true, avatarUrl: dicebear("lakshmi") },
];

const PAYROLL_HISTORY: PayrollRunDTO[] = [
  {
    id: "pay_2026_01",
    monthIso: "2026-01",
    status: "PAID",
    totalGrossPaise: 7790000 * 14,
    totalNetPaise: 6900000 * 14,
    staffCount: STAFF.length,
    processedAt: "2026-01-28T10:00:00Z",
    paidAt: "2026-01-30T11:00:00Z",
  },
  {
    id: "pay_2026_02",
    monthIso: "2026-02",
    status: "PAID",
    totalGrossPaise: 7790000 * 14,
    totalNetPaise: 6900000 * 14,
    staffCount: STAFF.length,
    processedAt: "2026-02-26T10:00:00Z",
    paidAt: "2026-02-28T11:00:00Z",
  },
  {
    id: "pay_2026_03",
    monthIso: "2026-03",
    status: "PAID",
    totalGrossPaise: 7790000 * 14,
    totalNetPaise: 6900000 * 14,
    staffCount: STAFF.length,
    processedAt: "2026-03-28T10:00:00Z",
    paidAt: "2026-03-30T11:00:00Z",
  },
  {
    id: "pay_2026_04",
    monthIso: "2026-04",
    status: "PROCESSED",
    totalGrossPaise: 7790000 * 14,
    totalNetPaise: 6900000 * 14,
    staffCount: STAFF.length,
    processedAt: "2026-04-26T10:00:00Z",
  },
  {
    id: "pay_2026_05",
    monthIso: "2026-05",
    status: "DRAFT",
    totalGrossPaise: STAFF.reduce((s, m) => s + m.monthlySalaryPaise, 0),
    totalNetPaise: Math.floor(STAFF.reduce((s, m) => s + m.monthlySalaryPaise, 0) * 0.88),
    staffCount: STAFF.length,
  },
];

export function listStaff(filter?: { role?: StaffRole | "all"; search?: string }) {
  let rows = STAFF.slice();
  if (filter?.role && filter.role !== "all") rows = rows.filter((s) => s.role === filter.role);
  if (filter?.search) {
    const q = filter.search.trim().toLowerCase();
    rows = rows.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.designation.toLowerCase().includes(q) ||
        s.employeeId.toLowerCase().includes(q) ||
        s.phone.includes(q)
    );
  }
  return rows;
}

export function listPayrollHistory() {
  return PAYROLL_HISTORY.slice().sort((a, b) => b.monthIso.localeCompare(a.monthIso));
}

export function getStaffStats() {
  const total = STAFF.length;
  const teaching = STAFF.filter((s) => s.role === "TEACHER" || s.role === "PE_INSTRUCTOR").length;
  const nonTeaching = total - teaching;
  const monthlyPayrollPaise = STAFF.reduce((s, m) => s + m.monthlySalaryPaise, 0);
  return { total, teaching, nonTeaching, monthlyPayrollPaise };
}

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  PRINCIPAL: "Principal",
  VICE_PRINCIPAL: "Vice Principal",
  TEACHER: "Teacher",
  ACCOUNTANT: "Accountant",
  ADMIN_OFFICER: "Admin Officer",
  LIBRARIAN: "Librarian",
  LAB_ATTENDANT: "Lab Attendant",
  PE_INSTRUCTOR: "PE Instructor",
  DRIVER: "Driver",
  SECURITY: "Security",
  PEON: "Peon",
  CLEANER: "Cleaner",
};

export const STAFF_GROUP_BY_ROLE: Record<StaffRole, "Leadership" | "Teaching" | "Administration" | "Support"> = {
  PRINCIPAL: "Leadership",
  VICE_PRINCIPAL: "Leadership",
  TEACHER: "Teaching",
  PE_INSTRUCTOR: "Teaching",
  ACCOUNTANT: "Administration",
  ADMIN_OFFICER: "Administration",
  LIBRARIAN: "Administration",
  LAB_ATTENDANT: "Administration",
  DRIVER: "Support",
  SECURITY: "Support",
  PEON: "Support",
  CLEANER: "Support",
};
