"use client";

import * as React from "react";
import {
  Document,
  PDFDownloadLink,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ExamDTO, ExamResultRow } from "@/lib/exams-store";
import { computeStudentSummary } from "@/lib/exams-store";
import { formatDate } from "@/lib/utils";

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 10, color: "#0F172A", fontFamily: "Helvetica" },

  // Header
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 2, borderBottomColor: "#0F172A", paddingBottom: 14 },
  logoBox: { width: 52, height: 52, borderRadius: 8, backgroundColor: "#2563EB", alignItems: "center", justifyContent: "center" },
  logoText: { color: "white", fontSize: 11, fontFamily: "Helvetica-Bold", letterSpacing: 1.5 },
  schoolBlock: { flex: 1, alignItems: "center" },
  schoolName: { fontSize: 16, fontFamily: "Helvetica-Bold" },
  schoolAddress: { marginTop: 2, fontSize: 9, color: "#475569" },
  schoolMeta: { marginTop: 2, fontSize: 9, color: "#64748B", fontStyle: "italic" },
  reportLabel: { fontSize: 9, color: "#64748B", textTransform: "uppercase", letterSpacing: 1.5 },
  reportYear: { marginTop: 1, fontSize: 11, fontFamily: "Helvetica-Bold" },

  // Exam header strip
  examStrip: { marginTop: 14, padding: 10, backgroundColor: "#EFF6FF", borderRadius: 6, alignItems: "center" },
  examName: { fontSize: 13, fontFamily: "Helvetica-Bold", color: "#1D4ED8", letterSpacing: 0.5 },
  examMeta: { marginTop: 2, fontSize: 9, color: "#475569" },

  // Student details box
  studentBox: { marginTop: 14, padding: 12, borderRadius: 6, borderWidth: 1, borderColor: "#E2E8F0" },
  studentTitle: { fontSize: 8, color: "#64748B", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 },
  studentRow: { flexDirection: "row", marginTop: 3 },
  studentCol: { flex: 1, flexDirection: "row" },
  studentLabel: { color: "#64748B", marginRight: 6, width: 70 },
  studentValue: { fontFamily: "Helvetica-Bold", flex: 1 },

  // Marks table
  table: { marginTop: 16, borderRadius: 6, borderWidth: 1, borderColor: "#E2E8F0", overflow: "hidden" },
  thead: { flexDirection: "row", backgroundColor: "#0F172A", paddingVertical: 8, paddingHorizontal: 10 },
  th: { fontSize: 8, color: "white", textTransform: "uppercase", letterSpacing: 1, fontFamily: "Helvetica-Bold" },
  thSubject: { flex: 4 },
  thMarks: { flex: 2, textAlign: "center" },
  thMax: { flex: 2, textAlign: "center" },
  thGrade: { flex: 2, textAlign: "center" },
  thStatus: { flex: 2, textAlign: "right" },

  trow: { flexDirection: "row", paddingVertical: 8, paddingHorizontal: 10, borderTopWidth: 1, borderTopColor: "#E2E8F0" },
  td: { fontSize: 10 },
  tdSubject: { flex: 4 },
  tdMarks: { flex: 2, textAlign: "center", fontFamily: "Helvetica-Bold" },
  tdMax: { flex: 2, textAlign: "center", color: "#64748B" },
  tdGrade: { flex: 2, textAlign: "center", fontFamily: "Helvetica-Bold" },
  tdStatus: { flex: 2, textAlign: "right" },

  tfoot: { flexDirection: "row", paddingVertical: 10, paddingHorizontal: 10, borderTopWidth: 2, borderTopColor: "#0F172A", backgroundColor: "#F8FAFC" },
  totalLabel: { flex: 6, fontFamily: "Helvetica-Bold" },
  totalValue: { flex: 2, textAlign: "center", fontFamily: "Helvetica-Bold" },

  // Summary cards
  summaryRow: { marginTop: 14, flexDirection: "row", gap: 10 },
  summaryCard: { flex: 1, padding: 10, borderRadius: 6, backgroundColor: "#F8FAFC", borderWidth: 1, borderColor: "#E2E8F0" },
  summaryLabel: { fontSize: 8, color: "#64748B", textTransform: "uppercase", letterSpacing: 1 },
  summaryValue: { marginTop: 3, fontSize: 16, fontFamily: "Helvetica-Bold", color: "#0F172A" },

  // Mini chart
  chartBox: { marginTop: 14, padding: 12, borderRadius: 6, borderWidth: 1, borderColor: "#E2E8F0" },
  chartTitle: { fontSize: 8, color: "#64748B", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 },
  chartRow: { flexDirection: "row", alignItems: "flex-end", gap: 6, height: 70 },
  chartBar: { flex: 1, backgroundColor: "#3B82F6", borderRadius: 3 },
  chartLabel: { marginTop: 4, fontSize: 8, color: "#475569", textAlign: "center" },

  // Remarks + signature row
  remarks: { marginTop: 14, padding: 10, borderRadius: 6, borderWidth: 1, borderColor: "#E2E8F0" },
  remarksLabel: { fontSize: 8, color: "#64748B", textTransform: "uppercase", letterSpacing: 1 },
  remarksValue: { marginTop: 3, fontSize: 10, color: "#0F172A", lineHeight: 1.4 },

  signatureRow: { marginTop: 22, flexDirection: "row", gap: 18 },
  sigBox: { flex: 1, alignItems: "center" },
  sigLine: { borderTopWidth: 1, borderTopColor: "#0F172A", paddingTop: 4, width: "100%", textAlign: "center", fontSize: 9, color: "#475569" },

  footer: { marginTop: 24, paddingTop: 8, borderTopWidth: 1, borderTopColor: "#E2E8F0", flexDirection: "row", justifyContent: "space-between", fontSize: 8, color: "#94A3B8" },
});

export interface ReportCardData {
  exam: ExamDTO;
  row: ExamResultRow;
  rank?: number;
  totalStudents?: number;
  attendancePct?: number;
  remarks?: string;
}

export function ReportCardDocument({ data }: { data: ReportCardData }) {
  const { exam, row, rank, totalStudents, attendancePct, remarks } = data;
  const summary = computeStudentSummary(exam, row);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.topRow}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>VIDIYA_SETU</Text>
          </View>
          <View style={styles.schoolBlock}>
            <Text style={styles.schoolName}>DAV Public School, Ludhiana</Text>
            <Text style={styles.schoolAddress}>Pakhowal Road, Ludhiana, Punjab 141008</Text>
            <Text style={styles.schoolMeta}>Affiliated to CBSE · Affiliation No. 1234567</Text>
          </View>
          <View style={{ width: 90, alignItems: "flex-end" }}>
            <Text style={styles.reportLabel}>Report card</Text>
            <Text style={styles.reportYear}>2025-26</Text>
          </View>
        </View>

        {/* Exam strip */}
        <View style={styles.examStrip}>
          <Text style={styles.examName}>{exam.name}</Text>
          <Text style={styles.examMeta}>
            {formatDate(exam.startDate)} → {formatDate(exam.endDate)} · {exam.className}
          </Text>
        </View>

        {/* Student details */}
        <View style={styles.studentBox}>
          <Text style={styles.studentTitle}>Student details</Text>
          <View style={styles.studentRow}>
            <View style={styles.studentCol}>
              <Text style={styles.studentLabel}>Name</Text>
              <Text style={styles.studentValue}>{row.studentName}</Text>
            </View>
            <View style={styles.studentCol}>
              <Text style={styles.studentLabel}>Class</Text>
              <Text style={styles.studentValue}>{exam.className}</Text>
            </View>
          </View>
          <View style={styles.studentRow}>
            <View style={styles.studentCol}>
              <Text style={styles.studentLabel}>Roll no.</Text>
              <Text style={styles.studentValue}>{row.rollNo ?? "—"}</Text>
            </View>
            <View style={styles.studentCol}>
              <Text style={styles.studentLabel}>Admission</Text>
              <Text style={styles.studentValue}>{row.studentId.replace(/^stu_/, "")}</Text>
            </View>
          </View>
        </View>

        {/* Marks table */}
        <View style={styles.table}>
          <View style={styles.thead}>
            <Text style={[styles.th, styles.thSubject]}>Subject</Text>
            <Text style={[styles.th, styles.thMarks]}>Marks</Text>
            <Text style={[styles.th, styles.thMax]}>Max</Text>
            <Text style={[styles.th, styles.thGrade]}>Grade</Text>
            <Text style={[styles.th, styles.thStatus]}>Status</Text>
          </View>
          {summary.subjectMarks.map((s) => (
            <View key={s.subjectId} style={styles.trow}>
              <Text style={[styles.td, styles.tdSubject]}>
                {s.name} <Text style={{ color: "#64748B" }}>· {s.code}</Text>
              </Text>
              <Text style={[styles.td, styles.tdMarks, s.status === "AB" ? { color: "#B45309" } : !s.pass ? { color: "#B91C1C" } : {}]}>
                {s.status === "AB" ? "AB" : s.marks}
              </Text>
              <Text style={[styles.td, styles.tdMax]}>{s.max}</Text>
              <Text style={[styles.td, styles.tdGrade]}>
                {s.status === "AB" ? "—" : gradeFor(s.pct)}
              </Text>
              <Text style={[styles.td, styles.tdStatus, !s.pass ? { color: "#B91C1C" } : { color: "#047857" }]}>
                {s.status === "AB" ? "Absent" : s.pass ? "Pass" : "Fail"}
              </Text>
            </View>
          ))}
          <View style={styles.tfoot}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{summary.total}</Text>
            <Text style={styles.totalValue}>{summary.max}</Text>
            <Text style={styles.totalValue}>{summary.grade}</Text>
            <Text style={[styles.totalValue, { textAlign: "right" }]}>{summary.pct}%</Text>
          </View>
        </View>

        {/* Summary cards */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Percentage</Text>
            <Text style={styles.summaryValue}>{summary.pct}%</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Grade</Text>
            <Text style={[styles.summaryValue, { color: gradeColor(summary.grade) }]}>{summary.grade}</Text>
          </View>
          {rank && totalStudents && (
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Class rank</Text>
              <Text style={styles.summaryValue}>
                {rank} <Text style={{ fontSize: 10, color: "#64748B" }}>/ {totalStudents}</Text>
              </Text>
            </View>
          )}
          {attendancePct != null && (
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Attendance</Text>
              <Text style={styles.summaryValue}>{attendancePct}%</Text>
            </View>
          )}
        </View>

        {/* Mini bar chart */}
        <View style={styles.chartBox}>
          <Text style={styles.chartTitle}>Subject-wise performance</Text>
          <View style={styles.chartRow}>
            {summary.subjectMarks.map((s) => (
              <View key={s.subjectId} style={{ flex: 1, alignItems: "center" }}>
                <View style={[styles.chartBar, { height: `${Math.max(2, s.pct)}%`, backgroundColor: barColor(s.pct) }]} />
                <Text style={styles.chartLabel}>{s.code}</Text>
                <Text style={[styles.chartLabel, { fontFamily: "Helvetica-Bold" }]}>{s.pct}%</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Remarks */}
        <View style={styles.remarks}>
          <Text style={styles.remarksLabel}>Class teacher remarks</Text>
          <Text style={styles.remarksValue}>
            {remarks ??
              `${row.studentName.split(" ")[0]} ne is ${exam.name} me ${summary.pct >= 75 ? "consistent and good" : summary.pct >= 50 ? "satisfactory" : "below-expected"} performance dikhayi hai. ${summary.pct < 60 ? "Weak subjects par focus chahiye." : "Iss tarah continue karein."}`}
          </Text>
        </View>

        {/* Signatures */}
        <View style={styles.signatureRow}>
          <View style={styles.sigBox}>
            <Text style={styles.sigLine}>Class Teacher</Text>
          </View>
          <View style={styles.sigBox}>
            <Text style={styles.sigLine}>Parent / Guardian</Text>
          </View>
          <View style={styles.sigBox}>
            <Text style={styles.sigLine}>Principal</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Issued: {formatDate(new Date().toISOString())}</Text>
          <Text>Computer-generated · vidiyasetu.app/r/{exam.id.slice(-6)}</Text>
        </View>
      </Page>
    </Document>
  );
}

function gradeFor(pct: number): string {
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 33) return "D";
  return "F";
}

function gradeColor(grade: string): string {
  if (grade.startsWith("A")) return "#047857";
  if (grade.startsWith("B")) return "#1D4ED8";
  if (grade.startsWith("C")) return "#B45309";
  return "#B91C1C";
}

function barColor(pct: number): string {
  if (pct >= 75) return "#10B981";
  if (pct >= 50) return "#F59E0B";
  return "#EF4444";
}

interface DownloadProps {
  data: ReportCardData;
  className?: string;
  children?: React.ReactNode | ((opts: { loading: boolean }) => React.ReactNode);
  fileName?: string;
}

interface PDFDownloadRenderArgs {
  blob: Blob | null;
  url: string | null;
  loading: boolean;
  error: Error | null;
}

export function ReportCardDownloadLink({ data, className, children, fileName }: DownloadProps) {
  const name = fileName ?? `VidiyaSetu-Report-${data.row.studentName.replace(/\s+/g, "-")}-${data.exam.name.replace(/\s+/g, "-")}.pdf`;
  const render = (args: PDFDownloadRenderArgs): React.ReactNode => {
    if (typeof children === "function") return children({ loading: args.loading });
    if (children != null) return children;
    return args.loading ? "Preparing..." : "Download report card";
  };
  return (
    <PDFDownloadLink document={<ReportCardDocument data={data} />} fileName={name} className={className}>
      {render as unknown as React.ReactNode}
    </PDFDownloadLink>
  );
}
