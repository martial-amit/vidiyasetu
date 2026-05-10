"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, ChevronLeft, Download, Loader2, Save, Send, SquarePen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/dashboard/page-header";
import type { ExamDTO, ExamResultRow } from "@/lib/exams-store";
import { saveMarksAction } from "@/app/actions/exams";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toast";

interface Props {
  exam: ExamDTO;
  initialRows: ExamResultRow[];
  allExams: ExamDTO[];
}

export function MarksGridClient({ exam, initialRows, allExams }: Props) {
  const [rows, setRows] = React.useState<ExamResultRow[]>(initialRows);
  const [dirty, setDirty] = React.useState<Set<string>>(new Set());

  const totalCells = rows.length * exam.subjects.length;
  const filledCells = React.useMemo(() => {
    let n = 0;
    for (const r of rows)
      for (const es of exam.subjects) {
        const v = r.marks[es.subjectId];
        if (v != null && v !== ("" as unknown as number)) n++;
      }
    return n;
  }, [rows, exam.subjects]);
  const pct = totalCells ? Math.round((filledCells / totalCells) * 100) : 0;

  const saveMutation = useMutation({
    mutationFn: () =>
      saveMarksAction({
        examId: exam.id,
        rows: rows
          .filter((r) => dirty.has(r.studentId))
          .map((r) => ({ studentId: r.studentId, marks: r.marks })),
      }),
    onSuccess: () => {
      toast.success("Marks saved", { description: "Auto-saved to draft." });
      setDirty(new Set());
    },
    onError: () => toast.error("Save fail"),
  });

  function setMark(studentId: string, subjectId: string, raw: string) {
    const trimmed = raw.trim().toUpperCase();
    let value: number | "AB" | "" = "";
    if (trimmed === "AB" || trimmed === "A") value = "AB";
    else if (trimmed === "") value = "";
    else {
      const n = Number(trimmed);
      if (!Number.isFinite(n)) return;
      const sub = exam.subjects.find((s) => s.subjectId === subjectId);
      const max = sub?.maxMarks ?? 100;
      value = Math.min(Math.max(0, Math.round(n)), max);
    }
    setRows((prev) =>
      prev.map((r) =>
        r.studentId === studentId
          ? { ...r, marks: { ...r.marks, [subjectId]: value === "" ? (undefined as unknown as number) : value } }
          : r
      )
    );
    setDirty((prev) => {
      const n = new Set(prev);
      n.add(studentId);
      return n;
    });
  }

  const refs = React.useRef<Map<string, HTMLInputElement>>(new Map());

  function focusCell(rowIdx: number, colIdx: number) {
    const r = rows[rowIdx];
    const c = exam.subjects[colIdx];
    if (!r || !c) return;
    const key = `${r.studentId}:${c.subjectId}`;
    refs.current.get(key)?.focus();
    refs.current.get(key)?.select();
  }

  // CSV export — opens directly in Excel / Google Sheets. Each row is a student,
  // each column a subject; total + percentage are computed live.
  function exportCSV() {
    const csvEscape = (v: string | number) => {
      const s = String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const header = ["Roll", "Student Name", ...exam.subjects.map((s) => `${s.subjectName} (/${s.maxMarks})`), "Total", "Percentage"];
    const lines = [header.map(csvEscape).join(",")];
    const totalMax = exam.subjects.reduce((s, x) => s + x.maxMarks, 0);
    for (const r of rows) {
      const cells: (string | number)[] = [r.rollNo ?? "", r.studentName ?? ""];
      let total = 0;
      let absent = false;
      for (const sub of exam.subjects) {
        const v = r.marks[sub.subjectId];
        if (v === "AB") {
          cells.push("AB");
          absent = true;
        } else if (typeof v === "number") {
          cells.push(v);
          total += v;
        } else {
          cells.push("");
        }
      }
      cells.push(absent ? "—" : total);
      cells.push(absent || totalMax === 0 ? "—" : `${Math.round((total / totalMax) * 100)}%`);
      lines.push(cells.map(csvEscape).join(","));
    }
    const csv = "\uFEFF" + lines.join("\n"); // BOM so Excel opens UTF-8 cleanly
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safeName = `${exam.className} ${exam.name}`.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
    a.href = url;
    a.download = `${safeName}-marks.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Exported to CSV", { description: "Excel ya Google Sheets me kholein." });
  }

  return (
    <div className="space-y-5">
      <Link
        href="/dashboard/admin/exams"
        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-3" /> All exams
      </Link>

      <PageHeader
        title={exam.name}
        subtitle={`${exam.className} · ${exam.subjects.length} subjects · ${rows.length} students`}
        right={
          <>
            <Button size="sm" variant="outline" onClick={exportCSV}>
              <Download className="size-3.5" /> Export CSV
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending || dirty.size === 0}
            >
              {saveMutation.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
              Save draft {dirty.size > 0 && `(${dirty.size})`}
            </Button>
            <Button size="sm" variant="glow">
              <Send className="size-3.5" /> Submit for review
            </Button>
          </>
        }
      />

      {/* Exam switcher chips */}
      <div className="flex flex-wrap gap-1.5">
        {allExams.slice(0, 6).map((e) => {
          const active = e.id === exam.id;
          return (
            <Link
              key={e.id}
              href={`/dashboard/teacher/marks?exam=${e.id}`}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background hover:border-primary/40"
              )}
            >
              {e.name} <span className="opacity-70">· {e.className}</span>
            </Link>
          );
        })}
      </div>

      {/* Progress */}
      <div className="rounded-xl border bg-card p-4">
        <div className="mb-2 flex items-baseline justify-between text-xs">
          <span className="font-medium">
            <SquarePen className="-mt-0.5 mr-1 inline size-3" />
            Grading progress
          </span>
          <span className="tabular-nums">
            <span className="font-semibold">{filledCells}</span>
            <span className="text-muted-foreground"> / {totalCells} cells · {pct}%</span>
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="h-full rounded-full bg-gradient-to-r from-primary to-blue-600"
          />
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          Tab/Enter to navigate. Type <code className="rounded bg-secondary px-1">AB</code> for absent.
          Auto-save on blur.
        </p>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto rounded-xl border bg-card shadow-soft-sm">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-secondary/90 text-[11px] font-medium uppercase tracking-wider text-muted-foreground backdrop-blur">
            <tr>
              <th className="sticky left-0 z-20 w-12 border-r bg-secondary/90 px-2 py-2.5 text-left">#</th>
              <th className="sticky left-12 z-20 min-w-[180px] border-r bg-secondary/90 px-3 py-2.5 text-left">
                Student
              </th>
              {exam.subjects.map((s) => (
                <th key={s.id} className="min-w-[80px] px-3 py-2.5 text-center">
                  <div className="font-semibold">{s.subjectCode}</div>
                  <div className="text-[10px] font-normal lowercase text-muted-foreground/80 tabular-nums">
                    /{s.maxMarks}
                  </div>
                </th>
              ))}
              <th className="px-3 py-2.5 text-right tabular-nums">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((r, rowIdx) => {
              const total = exam.subjects.reduce((sum, es) => {
                const v = r.marks[es.subjectId];
                return sum + (typeof v === "number" ? v : 0);
              }, 0);
              const max = exam.subjects.reduce((s, es) => s + es.maxMarks, 0);
              const isDirty = dirty.has(r.studentId);
              return (
                <tr key={r.studentId} className={cn("group hover:bg-secondary/30", isDirty && "bg-primary/[0.03]")}>
                  <td className="sticky left-0 z-10 bg-card px-2 py-2 text-xs tabular-nums text-muted-foreground group-hover:bg-secondary/30">
                    {r.rollNo ?? rowIdx + 1}
                  </td>
                  <td className="sticky left-12 z-10 border-r bg-card px-3 py-2 text-sm group-hover:bg-secondary/30">
                    <div className="truncate font-medium">{r.studentName}</div>
                    {isDirty && (
                      <Badge variant="soft" className="mt-0.5 h-4 rounded-full text-[9px]">
                        unsaved
                      </Badge>
                    )}
                  </td>
                  {exam.subjects.map((es, colIdx) => {
                    const v = r.marks[es.subjectId];
                    const display = v === "AB" ? "AB" : typeof v === "number" ? String(v) : "";
                    const fail = typeof v === "number" && v < es.passMarks;
                    const ab = v === "AB";
                    return (
                      <td key={es.id} className="px-1.5 py-1.5 text-center">
                        <input
                          ref={(el) => {
                            const k = `${r.studentId}:${es.subjectId}`;
                            if (el) refs.current.set(k, el);
                            else refs.current.delete(k);
                          }}
                          value={display}
                          onChange={(e) => setMark(r.studentId, es.subjectId, e.target.value)}
                          onBlur={() => {
                            if (dirty.has(r.studentId)) saveMutation.mutate();
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Tab" || e.key === "Enter") {
                              e.preventDefault();
                              if (e.shiftKey) {
                                if (colIdx > 0) focusCell(rowIdx, colIdx - 1);
                                else if (rowIdx > 0) focusCell(rowIdx - 1, exam.subjects.length - 1);
                              } else {
                                if (colIdx < exam.subjects.length - 1) focusCell(rowIdx, colIdx + 1);
                                else if (rowIdx < rows.length - 1) focusCell(rowIdx + 1, 0);
                              }
                            }
                          }}
                          className={cn(
                            "h-9 w-16 rounded-md border bg-background px-2 text-center text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-ring",
                            fail && "border-rose-300 bg-rose-50 text-rose-700",
                            ab && "border-amber-300 bg-amber-50 text-amber-700 font-semibold"
                          )}
                          aria-label={`${r.studentName} · ${es.subjectCode}`}
                        />
                      </td>
                    );
                  })}
                  <td className="px-3 py-2 text-right">
                    <span className="text-sm font-semibold tabular-nums">
                      {total}
                      <span className="text-xs text-muted-foreground">/{max}</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-muted-foreground">
        <CheckCircle2 className="-mt-0.5 mr-1 inline size-3 text-emerald-600" />
        Auto-save on blur. Bulk paste from Excel — copy column, click first cell, press Ctrl+V.
      </p>
    </div>
  );
}
