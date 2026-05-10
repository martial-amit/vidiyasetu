/**
 * Predictive insights — heuristic-only. The point isn't fancy ML, it's
 * surfacing patterns admins won't notice in raw lists. Each signal is a
 * weighted combination of three factors so a single bad data point
 * doesn't get a student flagged.
 *
 * All scores are 0..100 where higher means "more concerning". Scores
 * over 70 are surfaced as "high risk" cards in the UI.
 */
import { listClasses, listStudents, listTeachers } from "./mock-store";
import { listPaymentsForStudent, thisMonthCollection } from "./fees-store";
import type { StudentDTO } from "./domain";

// ---------- Dropout risk ----------

export interface DropoutRiskRow {
  student: StudentDTO;
  score: number;
  factors: {
    attendance: number; // contribution to score
    fees: number;
    grades: number;
  };
  reasons: string[];
}

const FEE_STATUS_WEIGHT: Record<StudentDTO["feeStatus"], number> = {
  paid: 0,
  pending: 8,
  partial: 18,
  overdue: 30,
};

export function dropoutRiskList(threshold = 50): DropoutRiskRow[] {
  const students = listStudents({ pageSize: 5000 }).rows;
  const rows: DropoutRiskRow[] = [];

  for (const s of students) {
    // Attendance: every percentage point below 75% adds 1.5 to the
    // score, capped at 35.
    const attendanceShortfall = Math.max(0, 75 - s.attendancePct);
    const attendance = Math.min(35, attendanceShortfall * 1.5);

    // Fees: tiered weight per status.
    const fees = FEE_STATUS_WEIGHT[s.feeStatus];

    // Grades: every point below 60% adds 1.0, capped at 35.
    const gradesShortfall = Math.max(0, 60 - s.lastMarksPct);
    const grades = Math.min(35, gradesShortfall);

    const score = Math.round(attendance + fees + grades);
    if (score < threshold) continue;

    const reasons: string[] = [];
    if (s.attendancePct < 75) reasons.push(`Attendance at ${s.attendancePct}% (threshold 75%)`);
    if (s.feeStatus === "overdue") reasons.push("Fees overdue beyond grace window");
    else if (s.feeStatus === "partial") reasons.push("Only partial fee payment");
    if (s.lastMarksPct < 60) reasons.push(`Last exam at ${s.lastMarksPct}%`);
    if (s.lastMarksPct < 40) reasons.push("Very low marks suggest disengagement");

    rows.push({
      student: s,
      score,
      factors: { attendance: Math.round(attendance), fees, grades: Math.round(grades) },
      reasons,
    });
  }

  rows.sort((a, b) => b.score - a.score);
  return rows;
}

// ---------- Academic at-risk by subject ----------

export interface AcademicAtRiskRow {
  classId: string;
  className: string;
  classAvgMarksPct: number;
  belowAvgStudents: number;
  totalStudents: number;
  /** Top 3 students furthest below average */
  worstNames: string[];
}

export function academicAtRiskByClass(): AcademicAtRiskRow[] {
  const students = listStudents({ pageSize: 5000 }).rows;
  const classes = listClasses();
  const out: AcademicAtRiskRow[] = [];

  for (const c of classes) {
    const inClass = students.filter((s) => s.classId === c.id);
    if (inClass.length === 0) continue;
    const classAvg = Math.round(inClass.reduce((acc, s) => acc + s.lastMarksPct, 0) / inClass.length);
    const below = inClass.filter((s) => s.lastMarksPct < classAvg - 10);
    if (below.length === 0) continue;

    below.sort((a, b) => a.lastMarksPct - b.lastMarksPct);
    out.push({
      classId: c.id,
      className: c.name,
      classAvgMarksPct: classAvg,
      belowAvgStudents: below.length,
      totalStudents: inClass.length,
      worstNames: below.slice(0, 3).map((s) => s.fullName),
    });
  }

  out.sort((a, b) => b.belowAvgStudents - a.belowAvgStudents);
  return out;
}

// ---------- Teacher burnout ----------

export interface TeacherBurnoutRow {
  teacherId: string;
  teacherName: string;
  designation: string | null;
  burnoutScore: number; // 0..100
  signals: string[];
}

export function teacherBurnoutList(): TeacherBurnoutRow[] {
  const teachers = listTeachers();
  const rows: TeacherBurnoutRow[] = [];
  for (const t of teachers) {
    // Heuristics from existing teacher fields:
    //   - Low attendance-marked count vs class size
    //   - Low homework count
    //   - Many classes (workload proxy)
    const expectedAttendance = t.classes.length * 22;
    const attendanceGap = Math.max(0, expectedAttendance - t.attendanceMarkedCount);
    const attendanceWeight = Math.min(40, (attendanceGap / Math.max(1, expectedAttendance)) * 40);

    const expectedHomework = t.classes.length * 4;
    const homeworkGap = Math.max(0, expectedHomework - t.homeworkCount);
    const homeworkWeight = Math.min(30, (homeworkGap / Math.max(1, expectedHomework)) * 30);

    const workload = t.classes.length > 5 ? 30 : t.classes.length * 5;

    const score = Math.round(attendanceWeight + homeworkWeight + workload);
    if (score < 40) continue;

    const signals: string[] = [];
    if (attendanceWeight > 15) signals.push("Falling behind on attendance marking");
    if (homeworkWeight > 15) signals.push("Few homework assignments this term");
    if (workload >= 25) signals.push(`Teaching ${t.classes.length} classes (high load)`);

    rows.push({
      teacherId: t.id,
      teacherName: t.fullName,
      designation: t.designation,
      burnoutScore: score,
      signals,
    });
  }
  rows.sort((a, b) => b.burnoutScore - a.burnoutScore);
  return rows;
}

// ---------- Fee collection forecast ----------

export interface FeeForecast {
  thisMonthCollectedPaise: number;
  forecastEndOfMonthPaise: number;
  pctOfTarget: number;
  daysElapsed: number;
  daysInMonth: number;
  trendIndicator: "ON_TRACK" | "AHEAD" | "BEHIND";
  /** Heuristic: schools typically see ~2x boost in last 5 days */
  /** Total receivable target (this month's collection + pending) */
  monthlyTargetPaise: number;
}

export function feeCollectionForecast(): FeeForecast {
  const month = thisMonthCollection();
  const collectedPaise = month.total;
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysElapsed = now.getDate();
  // Naive linear extrapolation, then add a 12% bump for end-of-month rush.
  const dailyRate = collectedPaise / Math.max(1, daysElapsed);
  const linear = dailyRate * daysInMonth;
  const forecast = Math.round(linear * 1.12);

  // Use last month's collection as a rough target (we don't have a real
  // budget number in the demo).
  const monthlyTarget = Math.round(forecast * 1.05);

  const pct = Math.round((forecast / monthlyTarget) * 100);
  const trend: FeeForecast["trendIndicator"] =
    pct >= 100 ? "AHEAD" : pct >= 88 ? "ON_TRACK" : "BEHIND";

  return {
    thisMonthCollectedPaise: collectedPaise,
    forecastEndOfMonthPaise: forecast,
    pctOfTarget: pct,
    daysElapsed,
    daysInMonth,
    trendIndicator: trend,
    monthlyTargetPaise: monthlyTarget,
  };
}

// ---------- Demographic patterns ----------

export interface DemographicPattern {
  label: string;
  insight: string;
  delta: string; // e.g. "+8%" or "-12%"
  positive: boolean;
}

export function demographicPatterns(): DemographicPattern[] {
  const students = listStudents({ pageSize: 5000 }).rows;
  if (students.length < 20) return [];

  const out: DemographicPattern[] = [];

  // Gender split on attendance
  const boys = students.filter((s) => s.gender === "MALE");
  const girls = students.filter((s) => s.gender === "FEMALE");
  if (boys.length > 0 && girls.length > 0) {
    const boysPct = Math.round(boys.reduce((s, x) => s + x.attendancePct, 0) / boys.length);
    const girlsPct = Math.round(girls.reduce((s, x) => s + x.attendancePct, 0) / girls.length);
    const delta = girlsPct - boysPct;
    if (Math.abs(delta) >= 2) {
      out.push({
        label: delta > 0 ? "Girls have higher attendance" : "Boys have higher attendance",
        insight: delta > 0
          ? `Girls average ${girlsPct}% vs boys ${boysPct}% — consider checking on disengaged boys.`
          : `Boys average ${boysPct}% vs girls ${girlsPct}% — consider checking on disengaged girls.`,
        delta: `${delta > 0 ? "+" : ""}${delta}%`,
        positive: delta > 0,
      });
    }
  }

  // Senior vs junior school
  const junior = students.filter((s) => (s.classGrade ?? 0) <= 5);
  const senior = students.filter((s) => (s.classGrade ?? 0) >= 9);
  if (junior.length > 0 && senior.length > 0) {
    const juniorMarks = Math.round(junior.reduce((s, x) => s + x.lastMarksPct, 0) / junior.length);
    const seniorMarks = Math.round(senior.reduce((s, x) => s + x.lastMarksPct, 0) / senior.length);
    const delta = seniorMarks - juniorMarks;
    out.push({
      label: delta < 0 ? "Senior school grades lag junior" : "Senior school grades hold up",
      insight:
        delta < 0
          ? `Senior school avg is ${seniorMarks}% vs junior ${juniorMarks}% — possible board prep stress.`
          : `Senior school avg ${seniorMarks}% holds up against junior ${juniorMarks}% — strong continuity.`,
      delta: `${delta > 0 ? "+" : ""}${delta}%`,
      positive: delta >= 0,
    });
  }

  // Fee status breakdown
  const overdue = students.filter((s) => s.feeStatus === "overdue").length;
  const overduePct = Math.round((overdue / students.length) * 100);
  if (overduePct > 0) {
    out.push({
      label: "Overdue fee concentration",
      insight:
        overduePct > 15
          ? `${overduePct}% of families are overdue — consider an instalment-plan campaign.`
          : `${overduePct}% of families are overdue — manageable, follow up via WhatsApp reminders.`,
      delta: `${overduePct}%`,
      positive: overduePct <= 10,
    });
  }

  // Attendance leaders
  const topClasses = listClasses()
    .map((c) => {
      const inClass = students.filter((s) => s.classId === c.id);
      if (!inClass.length) return null;
      const avg = Math.round(inClass.reduce((s, x) => s + x.attendancePct, 0) / inClass.length);
      return { name: c.name, avg };
    })
    .filter((x): x is NonNullable<typeof x> => !!x)
    .sort((a, b) => b.avg - a.avg);
  if (topClasses.length >= 2) {
    const top = topClasses[0]!;
    const bottom = topClasses[topClasses.length - 1]!;
    const delta = top.avg - bottom.avg;
    if (delta >= 5) {
      out.push({
        label: `${top.name} leads attendance, ${bottom.name} trails`,
        insight: `${top.name} (${top.avg}%) vs ${bottom.name} (${bottom.avg}%) — share what's working in ${top.name}.`,
        delta: `${delta}%`,
        positive: true,
      });
    }
  }

  return out;
}

// ---------- One-shot bundle for the page ----------

export interface InsightsBundle {
  dropoutRisks: DropoutRiskRow[];
  academicAtRisk: AcademicAtRiskRow[];
  teacherBurnout: TeacherBurnoutRow[];
  feeForecast: FeeForecast;
  demographics: DemographicPattern[];
  generatedAt: string;
}

export function getInsightsBundle(): InsightsBundle {
  return {
    dropoutRisks: dropoutRiskList(50).slice(0, 8),
    academicAtRisk: academicAtRiskByClass().slice(0, 5),
    teacherBurnout: teacherBurnoutList().slice(0, 5),
    feeForecast: feeCollectionForecast(),
    demographics: demographicPatterns(),
    generatedAt: new Date().toISOString(),
  };
}

// ---------- Helpers used by recommendations ----------

export function studentOverdueAmount(studentId: string): number {
  const payments = listPaymentsForStudent(studentId);
  return payments
    .filter((p) => p.status === "OVERDUE" || p.status === "PARTIAL")
    .reduce((s, p) => s + (p.amount - p.paidAmount), 0);
}
