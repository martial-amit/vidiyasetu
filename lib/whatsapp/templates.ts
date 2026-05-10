import type { TemplateName } from "./types";

/**
 * Hinglish + emoji template registry. AiSensy stores its own copy of these
 * (with placeholders) — Vidiya Setu keeps the local renderer too so we can
 * preview, fall back when AiSensy is unreachable, and run mock mode.
 */
export interface TemplateMeta {
  name: TemplateName;
  label: string;
  category: "transactional" | "marketing" | "alert";
  variables: { key: string; label: string; example: string }[];
  body: (vars: Record<string, string>) => string;
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const fmtINR = (rupees: string | number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(
    Number(rupees) || 0
  );

export const TEMPLATES: Record<TemplateName, TemplateMeta> = {
  attendance_absent: {
    name: "attendance_absent",
    label: "Absent alert",
    category: "alert",
    variables: [
      { key: "parentName", label: "Parent name", example: "Ramesh Sharma" },
      { key: "studentName", label: "Student name", example: "Aarav Sharma" },
      { key: "date", label: "Date (ISO)", example: new Date().toISOString() },
      { key: "schoolName", label: "School name", example: "DAV Public School, Ludhiana" },
    ],
    body: (v) =>
      `Namaste ${v.parentName} ji 🙏\n\nAapka beta/beti *${v.studentName}* aaj (${fmtDate(v.date)}) school me absent thay/thi. Agar koi medical reason ho to kripya inform karein.\n\nDhanyavaad,\n${v.schoolName}`,
  },
  fee_due: {
    name: "fee_due",
    label: "Fee due reminder",
    category: "transactional",
    variables: [
      { key: "parentName", label: "Parent name", example: "Ramesh" },
      { key: "studentName", label: "Student", example: "Aarav" },
      { key: "amount", label: "Amount (₹)", example: "4500" },
      { key: "dueDate", label: "Due date (ISO)", example: new Date().toISOString() },
      { key: "link", label: "Payment link", example: "https://app.vidiyasetu.school/pay/xyz" },
    ],
    body: (v) =>
      `Namaste ${v.parentName} ji 🙏\n\n${v.studentName} ki *${fmtINR(v.amount)}* ki fees ${fmtDate(v.dueDate)} tak due hai. UPI/online pay karein:\n${v.link}\n\nDhanyavaad`,
  },
  fee_paid_confirmation: {
    name: "fee_paid_confirmation",
    label: "Payment received",
    category: "transactional",
    variables: [
      { key: "parentName", label: "Parent", example: "Ramesh" },
      { key: "studentName", label: "Student", example: "Aarav" },
      { key: "amount", label: "Amount", example: "4500" },
      { key: "receiptNo", label: "Receipt #", example: "RC25001" },
      { key: "receiptUrl", label: "Receipt URL", example: "/receipt" },
    ],
    body: (v) =>
      `Shukriya ${v.parentName} ji 🙏\n\nApki *${fmtINR(v.amount)}* ki payment receive ho gayi.\nReceipt #${v.receiptNo}: ${v.receiptUrl}\n\nDhanyavaad`,
  },
  homework_new: {
    name: "homework_new",
    label: "New homework",
    category: "alert",
    variables: [
      { key: "studentName", label: "Student", example: "Aarav" },
      { key: "subject", label: "Subject", example: "Mathematics" },
      { key: "title", label: "Title", example: "Linear Equations Ex 3.2" },
      { key: "dueDate", label: "Due date", example: new Date().toISOString() },
    ],
    body: (v) =>
      `📚 Aapke ${v.studentName} ko *${v.subject}* ka homework mila hai:\n\n${v.title}\n\nDue: ${fmtDate(v.dueDate)}`,
  },
  exam_scheduled: {
    name: "exam_scheduled",
    label: "Exam schedule",
    category: "alert",
    variables: [
      { key: "studentName", label: "Student", example: "Aarav" },
      { key: "examName", label: "Exam", example: "Mid-term" },
      { key: "startDate", label: "Start date", example: new Date().toISOString() },
    ],
    body: (v) =>
      `📝 ${v.examName} schedule ho gaya hai.\n${v.studentName} ke liye start: ${fmtDate(v.startDate)}\n\nTimetable school app pe dekh sakte hain.`,
  },
  result_published: {
    name: "result_published",
    label: "Results published",
    category: "transactional",
    variables: [
      { key: "studentName", label: "Student", example: "Aarav" },
      { key: "examName", label: "Exam", example: "Mid-term" },
      { key: "percentage", label: "Percentage", example: "82" },
      { key: "grade", label: "Grade", example: "A" },
    ],
    body: (v) =>
      `🎉 Results out! ${v.studentName} ne ${v.examName} me *${v.percentage}%* (${v.grade}) score kiya.\n\nReport card download karein Vidiya Setu app se.`,
  },
  notice_general: {
    name: "notice_general",
    label: "General notice",
    category: "alert",
    variables: [
      { key: "title", label: "Title", example: "Republic Day celebration" },
      { key: "body", label: "Body", example: "26 Jan ko 8am school me aaiye" },
    ],
    body: (v) => `📢 *${v.title}*\n\n${v.body}`,
  },
  payment_link: {
    name: "payment_link",
    label: "Payment link",
    category: "transactional",
    variables: [
      { key: "parentName", label: "Parent", example: "Ramesh" },
      { key: "studentName", label: "Student", example: "Aarav" },
      { key: "amount", label: "Amount", example: "4500" },
      { key: "link", label: "Razorpay link", example: "https://rzp.io/i/abc" },
    ],
    body: (v) =>
      `Namaste ${v.parentName} ji 🙏\n\n${v.studentName} ki *${fmtINR(v.amount)}* fees pay karne ke liye click:\n${v.link}\n\nUPI / card / netbanking — sab options.`,
  },
  welcome_parent: {
    name: "welcome_parent",
    label: "Welcome parent",
    category: "transactional",
    variables: [
      { key: "parentName", label: "Parent", example: "Ramesh" },
      { key: "studentName", label: "Student", example: "Aarav" },
      { key: "schoolName", label: "School", example: "DAV Public School" },
    ],
    body: (v) =>
      `Namaste ${v.parentName} ji 🙏\n\nSwagat hai ${v.schoolName} parivaar me!\nAapka beta/beti ${v.studentName} ka admission successful hai.\n\nAttendance, fees, homework, results — sab WhatsApp pe milega. Vidiya Setu app me login karke aur details dekhein.`,
  },
  low_attendance_warning: {
    name: "low_attendance_warning",
    label: "Low attendance warning",
    category: "alert",
    variables: [
      { key: "parentName", label: "Parent", example: "Ramesh" },
      { key: "studentName", label: "Student", example: "Aarav" },
      { key: "percentage", label: "Attendance %", example: "68" },
    ],
    body: (v) =>
      `⚠️ Dhyaan dein ${v.parentName} ji.\n\n${v.studentName} ki attendance is mahine *${v.percentage}%* hai — 75% se kam. Improvement zaroori hai.\n\nKoi medical reason ho to please school se sampark karein.`,
  },
};

export function renderTemplate(name: TemplateName | string, vars: Record<string, string>): string {
  const tmpl = TEMPLATES[name as TemplateName];
  if (!tmpl) return JSON.stringify(vars);
  try {
    return tmpl.body(vars);
  } catch {
    return tmpl.label;
  }
}
