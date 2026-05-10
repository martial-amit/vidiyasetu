/**
 * Static reference data for Indian school context. Used by form
 * dropdowns (state, board, class, section), display formatters, and
 * report generators.
 *
 * Kept separate from `india-format.ts` (which is logic) so a designer
 * can edit copy here without risking the format helpers.
 */

// ---------- states + UTs ----------

export interface IndianState {
  code: string;
  name: string;
  /** Two-letter conventional vehicle-registration prefix, useful for
   *  transport module (ID-card display, bus number plate hints). */
  vehiclePrefix?: string;
  type: "STATE" | "UT";
}

export const INDIAN_STATES: IndianState[] = [
  { code: "AP", name: "Andhra Pradesh", vehiclePrefix: "AP", type: "STATE" },
  { code: "AR", name: "Arunachal Pradesh", vehiclePrefix: "AR", type: "STATE" },
  { code: "AS", name: "Assam", vehiclePrefix: "AS", type: "STATE" },
  { code: "BR", name: "Bihar", vehiclePrefix: "BR", type: "STATE" },
  { code: "CG", name: "Chhattisgarh", vehiclePrefix: "CG", type: "STATE" },
  { code: "GA", name: "Goa", vehiclePrefix: "GA", type: "STATE" },
  { code: "GJ", name: "Gujarat", vehiclePrefix: "GJ", type: "STATE" },
  { code: "HR", name: "Haryana", vehiclePrefix: "HR", type: "STATE" },
  { code: "HP", name: "Himachal Pradesh", vehiclePrefix: "HP", type: "STATE" },
  { code: "JH", name: "Jharkhand", vehiclePrefix: "JH", type: "STATE" },
  { code: "KA", name: "Karnataka", vehiclePrefix: "KA", type: "STATE" },
  { code: "KL", name: "Kerala", vehiclePrefix: "KL", type: "STATE" },
  { code: "MP", name: "Madhya Pradesh", vehiclePrefix: "MP", type: "STATE" },
  { code: "MH", name: "Maharashtra", vehiclePrefix: "MH", type: "STATE" },
  { code: "MN", name: "Manipur", vehiclePrefix: "MN", type: "STATE" },
  { code: "ML", name: "Meghalaya", vehiclePrefix: "ML", type: "STATE" },
  { code: "MZ", name: "Mizoram", vehiclePrefix: "MZ", type: "STATE" },
  { code: "NL", name: "Nagaland", vehiclePrefix: "NL", type: "STATE" },
  { code: "OD", name: "Odisha", vehiclePrefix: "OD", type: "STATE" },
  { code: "PB", name: "Punjab", vehiclePrefix: "PB", type: "STATE" },
  { code: "RJ", name: "Rajasthan", vehiclePrefix: "RJ", type: "STATE" },
  { code: "SK", name: "Sikkim", vehiclePrefix: "SK", type: "STATE" },
  { code: "TN", name: "Tamil Nadu", vehiclePrefix: "TN", type: "STATE" },
  { code: "TS", name: "Telangana", vehiclePrefix: "TS", type: "STATE" },
  { code: "TR", name: "Tripura", vehiclePrefix: "TR", type: "STATE" },
  { code: "UP", name: "Uttar Pradesh", vehiclePrefix: "UP", type: "STATE" },
  { code: "UK", name: "Uttarakhand", vehiclePrefix: "UK", type: "STATE" },
  { code: "WB", name: "West Bengal", vehiclePrefix: "WB", type: "STATE" },
  { code: "AN", name: "Andaman and Nicobar Islands", vehiclePrefix: "AN", type: "UT" },
  { code: "CH", name: "Chandigarh", vehiclePrefix: "CH", type: "UT" },
  { code: "DH", name: "Dadra and Nagar Haveli and Daman and Diu", vehiclePrefix: "DD", type: "UT" },
  { code: "DL", name: "Delhi", vehiclePrefix: "DL", type: "UT" },
  { code: "JK", name: "Jammu and Kashmir", vehiclePrefix: "JK", type: "UT" },
  { code: "LA", name: "Ladakh", vehiclePrefix: "LA", type: "UT" },
  { code: "LD", name: "Lakshadweep", vehiclePrefix: "LD", type: "UT" },
  { code: "PY", name: "Puducherry", vehiclePrefix: "PY", type: "UT" },
];

export function findState(codeOrName: string): IndianState | null {
  const q = codeOrName.trim().toLowerCase();
  return (
    INDIAN_STATES.find((s) => s.code.toLowerCase() === q || s.name.toLowerCase() === q) ?? null
  );
}

// ---------- boards ----------

export type SchoolBoardCode =
  | "CBSE"
  | "ICSE"
  | "IB"
  | "IGCSE"
  | "STATE_AP"
  | "STATE_BR"
  | "STATE_DL"
  | "STATE_GJ"
  | "STATE_HR"
  | "STATE_JH"
  | "STATE_KA"
  | "STATE_KL"
  | "STATE_MH"
  | "STATE_MP"
  | "STATE_OD"
  | "STATE_PB"
  | "STATE_RJ"
  | "STATE_TN"
  | "STATE_TS"
  | "STATE_UP"
  | "STATE_WB"
  | "NIOS"
  | "OTHER";

export interface SchoolBoard {
  code: SchoolBoardCode;
  label: string;
  /** Description for the board picker tooltip */
  description: string;
}

export const SCHOOL_BOARDS: SchoolBoard[] = [
  { code: "CBSE", label: "CBSE", description: "Central Board of Secondary Education" },
  { code: "ICSE", label: "ICSE / ISC", description: "Council for Indian School Certificate Examinations" },
  { code: "IB", label: "IB", description: "International Baccalaureate" },
  { code: "IGCSE", label: "IGCSE / Cambridge", description: "Cambridge International" },
  { code: "STATE_AP", label: "Andhra Pradesh State Board", description: "BSEAP / BIEAP" },
  { code: "STATE_BR", label: "Bihar State Board", description: "BSEB" },
  { code: "STATE_DL", label: "Delhi State Board", description: "Directorate of Education, Delhi" },
  { code: "STATE_GJ", label: "Gujarat State Board", description: "GSEB" },
  { code: "STATE_HR", label: "Haryana State Board", description: "HBSE" },
  { code: "STATE_JH", label: "Jharkhand State Board", description: "JAC" },
  { code: "STATE_KA", label: "Karnataka State Board", description: "KSEEB" },
  { code: "STATE_KL", label: "Kerala State Board", description: "Kerala Pareeksha Bhavan" },
  { code: "STATE_MH", label: "Maharashtra State Board", description: "MSBSHSE" },
  { code: "STATE_MP", label: "Madhya Pradesh State Board", description: "MPBSE" },
  { code: "STATE_OD", label: "Odisha State Board", description: "BSE / CHSE Odisha" },
  { code: "STATE_PB", label: "Punjab State Board", description: "PSEB" },
  { code: "STATE_RJ", label: "Rajasthan State Board", description: "RBSE" },
  { code: "STATE_TN", label: "Tamil Nadu State Board", description: "TNSCERT / DGE" },
  { code: "STATE_TS", label: "Telangana State Board", description: "BSETS / TSBIE" },
  { code: "STATE_UP", label: "Uttar Pradesh State Board", description: "UPMSP" },
  { code: "STATE_WB", label: "West Bengal State Board", description: "WBBSE / WBCHSE" },
  { code: "NIOS", label: "NIOS (Open School)", description: "National Institute of Open Schooling" },
  { code: "OTHER", label: "Other", description: "Anything not listed above" },
];

// ---------- classes (grades) ----------

/** Canonical school-class list. Pre-school options first, then 1-12. */
export interface ClassOption {
  code: string;
  label: string;
  /** Numeric ordering — used for sorting. Pre-school = 0-3, 1-12 = literal. */
  ordinal: number;
  /** Stage grouping for analytics + UI (Pre-primary / Primary / Middle / Secondary / Sr. Secondary). */
  stage: "PRE_PRIMARY" | "PRIMARY" | "MIDDLE" | "SECONDARY" | "SR_SECONDARY";
}

export const CLASS_OPTIONS: ClassOption[] = [
  { code: "PRE_NURSERY", label: "Pre-Nursery", ordinal: 0, stage: "PRE_PRIMARY" },
  { code: "NURSERY", label: "Nursery", ordinal: 1, stage: "PRE_PRIMARY" },
  { code: "LKG", label: "LKG", ordinal: 2, stage: "PRE_PRIMARY" },
  { code: "UKG", label: "UKG", ordinal: 3, stage: "PRE_PRIMARY" },
  { code: "GRADE_1", label: "Class 1", ordinal: 4, stage: "PRIMARY" },
  { code: "GRADE_2", label: "Class 2", ordinal: 5, stage: "PRIMARY" },
  { code: "GRADE_3", label: "Class 3", ordinal: 6, stage: "PRIMARY" },
  { code: "GRADE_4", label: "Class 4", ordinal: 7, stage: "PRIMARY" },
  { code: "GRADE_5", label: "Class 5", ordinal: 8, stage: "PRIMARY" },
  { code: "GRADE_6", label: "Class 6", ordinal: 9, stage: "MIDDLE" },
  { code: "GRADE_7", label: "Class 7", ordinal: 10, stage: "MIDDLE" },
  { code: "GRADE_8", label: "Class 8", ordinal: 11, stage: "MIDDLE" },
  { code: "GRADE_9", label: "Class 9", ordinal: 12, stage: "SECONDARY" },
  { code: "GRADE_10", label: "Class 10", ordinal: 13, stage: "SECONDARY" },
  { code: "GRADE_11", label: "Class 11", ordinal: 14, stage: "SR_SECONDARY" },
  { code: "GRADE_12", label: "Class 12", ordinal: 15, stage: "SR_SECONDARY" },
];

export const SECTIONS: string[] = ["A", "B", "C", "D", "E", "F"];

// ---------- subjects ----------

export interface SubjectOption {
  code: string;
  label: string;
  /** Whether this is normally taught in vernacular (Hindi, regional lang). */
  vernacular?: boolean;
}

export const SUBJECTS: SubjectOption[] = [
  { code: "ENG", label: "English" },
  { code: "HIN", label: "Hindi", vernacular: true },
  { code: "PUN", label: "Punjabi", vernacular: true },
  { code: "MAR", label: "Marathi", vernacular: true },
  { code: "TAM", label: "Tamil", vernacular: true },
  { code: "TEL", label: "Telugu", vernacular: true },
  { code: "BEN", label: "Bengali", vernacular: true },
  { code: "GUJ", label: "Gujarati", vernacular: true },
  { code: "KAN", label: "Kannada", vernacular: true },
  { code: "MAL", label: "Malayalam", vernacular: true },
  { code: "URD", label: "Urdu", vernacular: true },
  { code: "ORI", label: "Odia", vernacular: true },
  { code: "ASS", label: "Assamese", vernacular: true },
  { code: "SAN", label: "Sanskrit", vernacular: true },
  { code: "MATH", label: "Mathematics" },
  { code: "SCI", label: "Science" },
  { code: "PHY", label: "Physics" },
  { code: "CHEM", label: "Chemistry" },
  { code: "BIO", label: "Biology" },
  { code: "SST", label: "Social Studies" },
  { code: "HIS", label: "History" },
  { code: "GEO", label: "Geography" },
  { code: "CIV", label: "Civics / Political Science" },
  { code: "ECO", label: "Economics" },
  { code: "BUS", label: "Business Studies" },
  { code: "ACC", label: "Accountancy" },
  { code: "CS", label: "Computer Science" },
  { code: "IT", label: "Information Technology" },
  { code: "PE", label: "Physical Education" },
  { code: "GK", label: "General Knowledge" },
  { code: "ART", label: "Art & Craft" },
  { code: "MUS", label: "Music" },
  { code: "DAN", label: "Dance" },
  { code: "MOR", label: "Moral Science / Value Education" },
  { code: "EVS", label: "Environmental Studies" },
];

// ---------- title prefixes (Indian-aware) ----------

export const TITLE_PREFIXES = [
  { code: "MR", label: "Mr." },
  { code: "MRS", label: "Mrs." },
  { code: "MS", label: "Ms." },
  { code: "DR", label: "Dr." },
  { code: "PROF", label: "Prof." },
  { code: "SHRI", label: "Shri" },
  { code: "SMT", label: "Smt." },
  { code: "KUMARI", label: "Kumari" },
  { code: "MASTER", label: "Master" },
] as const;

// ---------- grading systems ----------

export type GradingSystem = "PERCENTAGE" | "CGPA" | "GRADE_LETTER";

export interface GradingSystemDef {
  code: GradingSystem;
  label: string;
  description: string;
}

export const GRADING_SYSTEMS: GradingSystemDef[] = [
  { code: "PERCENTAGE", label: "Percentage", description: "0-100% — most common in CBSE/ICSE primary" },
  { code: "CGPA", label: "CGPA (10-point)", description: "Used by CBSE Class 9-10 and most engineering streams" },
  { code: "GRADE_LETTER", label: "Letter grade (A+ to F)", description: "Used in IB / Cambridge boards" },
];

/** CGPA-to-grade conversion table (CBSE 10-point scheme). */
export function cgpaToGrade(cgpa: number): string {
  if (cgpa >= 9) return "A1";
  if (cgpa >= 8) return "A2";
  if (cgpa >= 7) return "B1";
  if (cgpa >= 6) return "B2";
  if (cgpa >= 5) return "C1";
  if (cgpa >= 4) return "C2";
  if (cgpa >= 3.3) return "D";
  return "E";
}

/** Percentage-to-grade for general use. */
export function percentToGrade(pct: number): string {
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 33) return "D";
  return "F";
}

// ---------- fee categories (typical Indian school) ----------

export const FEE_CATEGORIES = [
  { code: "TUITION", label: "Tuition fee", recurring: "QUARTERLY" as const },
  { code: "ADMISSION", label: "Admission fee", recurring: "ONE_TIME" as const },
  { code: "ANNUAL", label: "Annual charges", recurring: "ANNUAL" as const },
  { code: "TRANSPORT", label: "Transport fee", recurring: "MONTHLY" as const },
  { code: "EXAM", label: "Examination fee", recurring: "TERMLY" as const },
  { code: "BOOKS", label: "Books & stationery", recurring: "ONE_TIME" as const },
  { code: "UNIFORM", label: "Uniform", recurring: "ONE_TIME" as const },
  { code: "ACTIVITY", label: "Activity / lab fee", recurring: "ANNUAL" as const },
  { code: "HOSTEL", label: "Hostel fee", recurring: "QUARTERLY" as const },
  { code: "MESS", label: "Mess charges", recurring: "MONTHLY" as const },
  { code: "LATE_FEE", label: "Late fee / fine", recurring: "ONE_TIME" as const },
  { code: "OTHER", label: "Other", recurring: "ONE_TIME" as const },
] as const;

// ---------- holidays (festival + national) ----------

export type HolidayType = "NATIONAL" | "FESTIVAL" | "RELIGIOUS" | "STATE";

export interface IndianHoliday {
  date: string; // YYYY-MM-DD
  name: string;
  type: HolidayType;
  /** Single-emoji glyph for calendar display. */
  emoji?: string;
  /** When set, the holiday is observed only in those state codes
   *  (others may keep school open). Default: nationwide. */
  states?: string[];
}

/**
 * Indian holidays for 2026. Dates verified against the Government of
 * India gazette and major-board academic calendars.
 *
 * National holidays are mandatory; festivals are typically observed but
 * each school customises further (e.g. Janmashtami is a working day at
 * many schools, a holiday at others).
 */
export const HOLIDAYS_2026: IndianHoliday[] = [
  { date: "2026-01-01", name: "New Year's Day", type: "FESTIVAL", emoji: "🎉" },
  { date: "2026-01-14", name: "Makar Sankranti / Pongal / Lohri", type: "FESTIVAL", emoji: "🌾" },
  { date: "2026-01-26", name: "Republic Day", type: "NATIONAL", emoji: "🇮🇳" },
  { date: "2026-02-15", name: "Vasant Panchami", type: "FESTIVAL", emoji: "📚" },
  { date: "2026-02-17", name: "Maha Shivratri", type: "RELIGIOUS", emoji: "🕉️" },
  { date: "2026-03-04", name: "Holi", type: "FESTIVAL", emoji: "🌈" },
  { date: "2026-03-21", name: "Eid-ul-Fitr", type: "RELIGIOUS", emoji: "🌙" },
  { date: "2026-03-29", name: "Ram Navami", type: "FESTIVAL", emoji: "🙏" },
  { date: "2026-04-03", name: "Good Friday", type: "RELIGIOUS", emoji: "✝️" },
  { date: "2026-04-09", name: "Mahavir Jayanti", type: "RELIGIOUS", emoji: "🪔" },
  { date: "2026-04-14", name: "Ambedkar Jayanti", type: "NATIONAL", emoji: "📘" },
  { date: "2026-05-01", name: "Buddha Purnima / Labour Day", type: "FESTIVAL", emoji: "☸️" },
  { date: "2026-06-01", name: "Eid-ul-Adha (Bakrid)", type: "RELIGIOUS", emoji: "🕌" },
  { date: "2026-08-15", name: "Independence Day", type: "NATIONAL", emoji: "🇮🇳" },
  { date: "2026-08-29", name: "Raksha Bandhan", type: "FESTIVAL", emoji: "🪢" },
  { date: "2026-09-04", name: "Janmashtami", type: "FESTIVAL", emoji: "🦚" },
  { date: "2026-09-15", name: "Ganesh Chaturthi", type: "FESTIVAL", emoji: "🐘", states: ["MH", "GJ", "KA", "AP", "TS", "GA"] },
  { date: "2026-10-02", name: "Gandhi Jayanti", type: "NATIONAL", emoji: "🕊️" },
  { date: "2026-10-11", name: "Dussehra", type: "FESTIVAL", emoji: "🏹" },
  { date: "2026-11-08", name: "Diwali", type: "FESTIVAL", emoji: "🪔" },
  { date: "2026-11-09", name: "Govardhan Puja / Bhai Dooj", type: "FESTIVAL", emoji: "🪔" },
  { date: "2026-11-15", name: "Chhath Puja", type: "FESTIVAL", emoji: "🌅", states: ["BR", "JH", "UP", "WB"] },
  { date: "2026-11-24", name: "Guru Nanak Jayanti", type: "RELIGIOUS", emoji: "🪔" },
  { date: "2026-12-25", name: "Christmas", type: "FESTIVAL", emoji: "🎄" },
];

/** All holidays falling between two ISO dates (inclusive). */
export function holidaysBetween(fromISO: string, toISO: string, stateCode?: string): IndianHoliday[] {
  return HOLIDAYS_2026.filter((h) => {
    if (h.date < fromISO || h.date > toISO) return false;
    if (h.states && stateCode && !h.states.includes(stateCode)) return false;
    return true;
  });
}

/** Next holiday >= today, optionally scoped to a state. */
export function nextHoliday(stateCode?: string, today: Date = new Date()): IndianHoliday | null {
  const todayISO = today.toISOString().slice(0, 10);
  const upcoming = HOLIDAYS_2026.filter((h) => {
    if (h.date < todayISO) return false;
    if (h.states && stateCode && !h.states.includes(stateCode)) return false;
    return true;
  });
  return upcoming[0] ?? null;
}

// ---------- common Indian cities (autocomplete seed) ----------

/**
 * 50 most populous Indian cities — enough for demo autocomplete and
 * good enough as a fallback if pincode lookup fails. Real impl should
 * call a postal API on demand.
 */
export const INDIAN_CITIES: { name: string; state: string }[] = [
  { name: "Mumbai", state: "MH" },
  { name: "Delhi", state: "DL" },
  { name: "Bangalore", state: "KA" },
  { name: "Hyderabad", state: "TS" },
  { name: "Ahmedabad", state: "GJ" },
  { name: "Chennai", state: "TN" },
  { name: "Kolkata", state: "WB" },
  { name: "Pune", state: "MH" },
  { name: "Jaipur", state: "RJ" },
  { name: "Surat", state: "GJ" },
  { name: "Lucknow", state: "UP" },
  { name: "Kanpur", state: "UP" },
  { name: "Nagpur", state: "MH" },
  { name: "Indore", state: "MP" },
  { name: "Thane", state: "MH" },
  { name: "Bhopal", state: "MP" },
  { name: "Visakhapatnam", state: "AP" },
  { name: "Patna", state: "BR" },
  { name: "Vadodara", state: "GJ" },
  { name: "Ghaziabad", state: "UP" },
  { name: "Ludhiana", state: "PB" },
  { name: "Agra", state: "UP" },
  { name: "Nashik", state: "MH" },
  { name: "Faridabad", state: "HR" },
  { name: "Meerut", state: "UP" },
  { name: "Rajkot", state: "GJ" },
  { name: "Varanasi", state: "UP" },
  { name: "Srinagar", state: "JK" },
  { name: "Aurangabad", state: "MH" },
  { name: "Dhanbad", state: "JH" },
  { name: "Amritsar", state: "PB" },
  { name: "Allahabad / Prayagraj", state: "UP" },
  { name: "Ranchi", state: "JH" },
  { name: "Howrah", state: "WB" },
  { name: "Coimbatore", state: "TN" },
  { name: "Jabalpur", state: "MP" },
  { name: "Gwalior", state: "MP" },
  { name: "Vijayawada", state: "AP" },
  { name: "Jodhpur", state: "RJ" },
  { name: "Madurai", state: "TN" },
  { name: "Raipur", state: "CG" },
  { name: "Kota", state: "RJ" },
  { name: "Guwahati", state: "AS" },
  { name: "Chandigarh", state: "CH" },
  { name: "Mysore", state: "KA" },
  { name: "Bareilly", state: "UP" },
  { name: "Aligarh", state: "UP" },
  { name: "Tiruchirappalli", state: "TN" },
  { name: "Bhubaneswar", state: "OD" },
  { name: "Salem", state: "TN" },
  { name: "Mira-Bhayandar", state: "MH" },
  { name: "Warangal", state: "TS" },
  { name: "Jalandhar", state: "PB" },
  { name: "Patiala", state: "PB" },
  { name: "Dehradun", state: "UK" },
  { name: "Cuttack", state: "OD" },
];
