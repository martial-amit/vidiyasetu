"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CloudUpload,
  Download,
  FileSpreadsheet,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import * as XLSX from "xlsx";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NumberCounter } from "@/components/animations";
import { cn } from "@/lib/utils";
import { phoneSchema } from "@/lib/schemas";
import type { ClassDTO, StudentDTO, StudentInput } from "@/lib/domain";
import { bulkCreateStudents } from "@/app/actions/students";
import { toast } from "@/components/ui/toast";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classes: ClassDTO[];
}

interface ParsedRow {
  rowIdx: number;
  firstName: string;
  lastName: string;
  className: string; // raw from sheet, mapped to id
  classId: string | null;
  rollNo: string;
  admissionNo: string;
  fatherName: string;
  fatherPhone: string;
  motherName: string;
  motherPhone: string;
  errors: string[];
}

type Step = "upload" | "review" | "confirm" | "done";

export function BulkImportModal({ open, onOpenChange, classes }: Props) {
  const qc = useQueryClient();
  const [step, setStep] = React.useState<Step>("upload");
  const [parsing, setParsing] = React.useState(false);
  const [rows, setRows] = React.useState<ParsedRow[]>([]);
  const [filename, setFilename] = React.useState<string>("");
  const [importedCount, setImportedCount] = React.useState(0);

  function reset() {
    setStep("upload");
    setRows([]);
    setFilename("");
    setImportedCount(0);
  }

  React.useEffect(() => {
    if (!open) setTimeout(reset, 300);
  }, [open]);

  // ----- Excel parse -----
  async function parseFile(file: File) {
    setFilename(file.name);
    setParsing(true);
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]!]!;
      type SheetRow = Record<string, string | number | undefined>;
      const json = XLSX.utils.sheet_to_json<SheetRow>(ws, { defval: "" });

      if (json.length === 0) {
        toast.error("Sheet khaali hai", {
          description: "Pehli row me column headers aur uske baad student rows hone chahiye.",
        });
        return;
      }
      if (json.length > 2000) {
        toast.error("Sheet bahut badi hai", {
          description: `${json.length} rows mile — ek baar me sirf 2,000 rows import kar sakte hain. Sheet ko split karein.`,
        });
        return;
      }

      // Pre-pass: remember admission numbers we've already seen so the second
      // occurrence can flag itself as a within-sheet duplicate (Excel's
      // cmd-D mistake is the most common cause).
      const adminSeen = new Set<string>();
      const parsed: ParsedRow[] = json.map((r, i) => {
        const get = (k: string) => String(r[k] ?? r[k.toLowerCase()] ?? r[k.toUpperCase()] ?? "").trim();
        const className = get("class") || get("Class");
        const cls = classes.find(
          (c) =>
            c.name.toLowerCase() === className.toLowerCase() ||
            `${c.grade}-${c.section}`.toLowerCase() === className.toLowerCase() ||
            `${c.grade} - ${c.section}`.toLowerCase() === className.toLowerCase()
        );
        const errors: string[] = [];
        const firstName = get("First Name") || get("FirstName") || get("first_name");
        const lastName = get("Last Name") || get("LastName") || get("last_name");
        // Excel often types phone-shaped cells as numbers, dropping leading
        // zeros and stripping spaces. Pull non-digits out so the schema
        // sees what the user meant — "98765 43210" → "9876543210".
        const fatherPhone = (get("Father Phone") || get("father_phone") || get("FatherPhone")).replace(/\D/g, "");
        const motherPhone = (get("Mother Phone") || get("mother_phone") || get("MotherPhone")).replace(/\D/g, "");
        const fatherName = get("Father Name") || get("FatherName") || get("father_name");
        const motherName = get("Mother Name") || get("MotherName") || get("mother_name");
        const rawAdm = get("Admission No") || get("admission_no") || get("AdmissionNo");
        const admissionNo = rawAdm.toUpperCase().replace(/\s+/g, "");
        const rollNo = get("Roll No") || get("roll_no") || get("RollNo");

        if (!firstName) errors.push("First name missing");
        if (!cls) errors.push(`Class "${className}" doesn't match any existing class`);
        if (!fatherName && !motherName) errors.push("Kam se kam ek parent name chahiye");
        if (fatherPhone && !phoneSchema.safeParse(fatherPhone).success) errors.push("Father phone 10-digit Indian number nahi hai");
        if (motherPhone && !phoneSchema.safeParse(motherPhone).success) errors.push("Mother phone 10-digit Indian number nahi hai");
        if (!admissionNo) errors.push("Admission no missing");
        if (admissionNo && adminSeen.has(admissionNo))
          errors.push(`Duplicate admission no "${admissionNo}" — pehle bhi is sheet me hai`);
        if (admissionNo) adminSeen.add(admissionNo);

        return {
          rowIdx: i + 2, // sheet row (1-indexed + header)
          firstName,
          lastName,
          className,
          classId: cls?.id ?? null,
          rollNo,
          admissionNo,
          fatherName,
          fatherPhone,
          motherName,
          motherPhone,
          errors,
        };
      });
      setRows(parsed);
      setStep("review");
    } catch (err) {
      console.error(err);
      toast.error("Excel parse nahi ho payi", {
        description: "File corrupt lag rahi hai ya sahi format me nahi hai. Template download karke try karein.",
      });
    } finally {
      setParsing(false);
    }
  }

  function downloadTemplate() {
    const headers = [
      "First Name",
      "Last Name",
      "Class",
      "Admission No",
      "Roll No",
      "Father Name",
      "Father Phone",
      "Mother Name",
      "Mother Phone",
    ];
    const sample = [
      ["Aarav", "Sharma", "Class 10 - A", "DAV1031", "12", "Ramesh Sharma", "9876543210", "Sunita Sharma", "9876512345"],
      ["Diya", "Verma", "Class 9 - A", "DAV1032", "08", "Rakesh Verma", "9876511122", "", ""],
    ];
    const ws = XLSX.utils.aoa_to_sheet([headers, ...sample]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    XLSX.writeFile(wb, "vidiyasetu-students-template.xlsx");
  }

  const validRows = rows.filter((r) => r.errors.length === 0);
  const invalidRows = rows.filter((r) => r.errors.length > 0);

  const importMutation = useMutation({
    mutationFn: bulkCreateStudents,
    onSuccess: (res) => {
      setImportedCount(res.count);
      setStep("done");
      qc.invalidateQueries({ queryKey: ["students"] });
      // Optimistically inject — backend already created, this re-pulls from server-only mock
      qc.setQueryData<StudentDTO[]>(["students"], (prev = []) => prev);
      if (res.failed.length > 0) {
        // Server-side rejections (mostly admission-no clashes against
        // existing students) — surface each one so the operator can
        // re-upload only the corrected rows.
        const sample = res.failed.slice(0, 3).map((f) => `Row with adm ${f.admissionNo}: ${f.reason}`).join("\n");
        const more = res.failed.length > 3 ? `\n…and ${res.failed.length - 3} more` : "";
        toast.warning(`${res.count} imported, ${res.failed.length} rejected`, {
          description: sample + more,
          duration: 8000,
        });
      } else if (res.count > 0) {
        toast.success(`${res.count} students imported successfully 🎉`);
      }
    },
    onError: (err) => {
      toast.error("Import nahi ho payi", {
        description:
          err instanceof Error
            ? err.message
            : "Internet check karein aur dobara try karein. Problem rahe to support contact karein.",
      });
    },
  });

  function startImport() {
    const inputs: StudentInput[] = validRows.map((r) => ({
      firstName: r.firstName,
      lastName: r.lastName || undefined,
      classId: r.classId,
      admissionNo: r.admissionNo,
      rollNo: r.rollNo || undefined,
      parents: [
        ...(r.fatherName
          ? [
              {
                name: r.fatherName,
                phone: r.fatherPhone,
                relation: "FATHER" as const,
                isPrimary: true,
              },
            ]
          : []),
        ...(r.motherName
          ? [
              {
                name: r.motherName,
                phone: r.motherPhone,
                relation: "MOTHER" as const,
                isPrimary: !r.fatherName,
              },
            ]
          : []),
      ],
    }));
    setStep("confirm");
    importMutation.mutate(inputs);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] !max-w-3xl overflow-hidden p-0">
        <DialogHeader className="border-b px-5 py-4">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <FileSpreadsheet className="size-5 text-primary" />
            Bulk import students
            {filename && step !== "upload" && (
              <Badge variant="soft" className="rounded-md font-normal">
                {filename}
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <Stepper step={step} />

        <div className="relative max-h-[64dvh] min-h-[280px] overflow-y-auto p-5">
          <AnimatePresence mode="wait">
            {step === "upload" && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.35 }}
                className="space-y-4"
              >
                <Dropzone parsing={parsing} onFile={parseFile} />
                <button
                  type="button"
                  onClick={downloadTemplate}
                  className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-primary hover:underline"
                >
                  <Download className="size-3.5" /> Download Excel template
                </button>
                <div className="rounded-lg border bg-secondary/40 p-3 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Tip:</span> Template me column names exactly waise rakhein
                  (First Name, Last Name, Class, Admission No, Roll No, Father Phone…).
                  Phone numbers 10 digits chahiye.
                </div>
              </motion.div>
            )}

            {step === "review" && (
              <motion.div
                key="review"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.35 }}
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3">
                  <div className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-medium text-emerald-700">
                    <CheckCircle2 className="size-4" />
                    {validRows.length} ready
                  </div>
                  {invalidRows.length > 0 && (
                    <div className="flex items-center gap-2 rounded-full bg-rose-500/10 px-3 py-1 text-sm font-medium text-rose-700">
                      <AlertTriangle className="size-4" />
                      {invalidRows.length} have errors
                    </div>
                  )}
                  <div className="ml-auto text-xs text-muted-foreground">
                    {rows.length} total rows · errors hover karke fix tips dekhein
                  </div>
                </div>

                <ReviewTable rows={rows} classes={classes} setRows={setRows} />
              </motion.div>
            )}

            {step === "confirm" && (
              <motion.div
                key="confirm"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.35 }}
                className="grid place-items-center py-12 text-center"
              >
                <Loader2 className="size-8 animate-spin text-primary" />
                <div className="mt-4 text-base font-semibold">
                  Importing {validRows.length} students...
                </div>
                <p className="mt-1 max-w-md text-sm text-muted-foreground">
                  Tab band na karein — yeh thoda time lega.
                </p>
                <div className="mt-6 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-secondary">
                  <motion.div
                    className="h-full bg-gradient-to-r from-primary to-blue-500"
                    initial={{ width: "0%" }}
                    animate={{ width: ["0%", "60%", "92%"] }}
                    transition={{ duration: 1.4, ease: "easeInOut" }}
                  />
                </div>
              </motion.div>
            )}

            {step === "done" && (
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5 }}
                className="grid place-items-center py-12 text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 240, damping: 14 }}
                  className="grid size-16 place-items-center rounded-full bg-emerald-500 text-white shadow-glow"
                >
                  <svg viewBox="0 0 52 52" className="size-9">
                    <motion.path
                      d="M14 27 L23 36 L40 18"
                      stroke="white"
                      strokeWidth="4"
                      strokeLinecap="round"
                      fill="none"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.6, delay: 0.15 }}
                    />
                  </svg>
                </motion.div>
                <div className="mt-4 text-2xl font-semibold tracking-tight">
                  <NumberCounter to={importedCount} duration={1.6} /> students imported
                </div>
                <p className="mt-1 text-sm text-muted-foreground">Aapke list me add ho gaye hain.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <Footer
          step={step}
          rows={rows}
          validCount={validRows.length}
          invalidCount={invalidRows.length}
          parsing={parsing}
          onCancel={() => onOpenChange(false)}
          onBack={() => setStep("upload")}
          onContinue={startImport}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function Stepper({ step }: { step: Step }) {
  const idx = step === "upload" ? 0 : step === "review" ? 1 : step === "confirm" ? 2 : 3;
  return (
    <div className="border-b bg-secondary/30 px-5 py-3">
      <div className="flex items-center gap-3">
        {["Upload", "Review", "Confirm"].map((label, i) => {
          const status: "done" | "current" | "todo" = i < idx ? "done" : i === idx ? "current" : "todo";
          return (
            <React.Fragment key={label}>
              <div className="flex items-center gap-2 text-xs font-medium">
                <span
                  className={cn(
                    "grid size-5 place-items-center rounded-full text-[10px]",
                    status === "done"
                      ? "bg-primary text-primary-foreground"
                      : status === "current"
                      ? "bg-primary text-primary-foreground ring-2 ring-primary/20 ring-offset-2 ring-offset-secondary"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {status === "done" ? <CheckCircle2 className="size-3" /> : i + 1}
                </span>
                <span className={status === "todo" ? "text-muted-foreground" : ""}>{label}</span>
              </div>
              {i < 2 && (
                <div className="relative h-px flex-1 bg-border">
                  <motion.div
                    initial={false}
                    animate={{ width: i < idx ? "100%" : "0%" }}
                    transition={{ duration: 0.4 }}
                    className="absolute inset-y-0 left-0 bg-primary"
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

function Footer({
  step,
  validCount,
  invalidCount,
  rows,
  parsing,
  onCancel,
  onBack,
  onContinue,
  onClose,
}: {
  step: Step;
  validCount: number;
  invalidCount: number;
  rows: ParsedRow[];
  parsing: boolean;
  onCancel: () => void;
  onBack: () => void;
  onContinue: () => void;
  onClose: () => void;
}) {
  if (step === "confirm") return null;
  return (
    <div className="flex items-center justify-end gap-2 border-t bg-background/95 px-5 py-3 backdrop-blur">
      {step === "upload" && (
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
      )}
      {step === "review" && (
        <>
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft className="size-4" /> Back
          </Button>
          <Button
            variant="glow"
            onClick={onContinue}
            disabled={validCount === 0 || parsing || invalidCount > 0 && rows.length === 0}
            className="min-w-44"
          >
            Import {validCount} students <ArrowRight className="size-4" />
          </Button>
        </>
      )}
      {step === "done" && (
        <Button variant="glow" onClick={onClose}>
          View all students
        </Button>
      )}
    </div>
  );
}

function Dropzone({ parsing, onFile }: { parsing: boolean; onFile: (file: File) => void }) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [drag, setDrag] = React.useState(false);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        const f = e.dataTransfer.files?.[0];
        if (f) onFile(f);
      }}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
      className={cn(
        "grid cursor-pointer place-items-center rounded-2xl border-2 border-dashed p-10 text-center transition-colors",
        drag ? "border-primary bg-primary/5" : "border-border bg-secondary/30 hover:border-primary/40 hover:bg-primary/5"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept=".xlsx,.xls,.csv"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
        }}
      />
      {parsing ? (
        <>
          <Loader2 className="size-9 animate-spin text-primary" />
          <div className="mt-3 text-sm font-medium">Parsing...</div>
        </>
      ) : (
        <>
          <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
            <CloudUpload className="size-6" />
          </span>
          <div className="mt-3 text-base font-semibold">
            Drag & drop your Excel file
          </div>
          <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
            Ya yahan click karein. .xlsx, .xls, ya .csv supported hai.
          </p>
        </>
      )}
    </div>
  );
}

function ReviewTable({
  rows,
  classes,
  setRows,
}: {
  rows: ParsedRow[];
  classes: ClassDTO[];
  setRows: React.Dispatch<React.SetStateAction<ParsedRow[]>>;
}) {
  function update(rowIdx: number, patch: Partial<ParsedRow>) {
    setRows((prev) =>
      prev.map((r) => {
        if (r.rowIdx !== rowIdx) return r;
        const next = { ...r, ...patch };
        // Re-validate
        const errors: string[] = [];
        if (!next.firstName) errors.push("First name missing");
        if (!next.classId) errors.push("Class invalid");
        if (!next.fatherName && !next.motherName) errors.push("Kam se kam ek parent name chahiye");
        if (next.fatherPhone && !phoneSchema.safeParse(next.fatherPhone).success) errors.push("Father phone galat");
        if (next.motherPhone && !phoneSchema.safeParse(next.motherPhone).success) errors.push("Mother phone galat");
        if (!next.admissionNo) errors.push("Admission no missing");
        next.errors = errors;
        return next;
      })
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <table className="w-full text-sm">
        <thead className="bg-secondary/40 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          <tr>
            <th className="px-3 py-2.5 text-left">Row</th>
            <th className="px-3 py-2.5 text-left">Name</th>
            <th className="px-3 py-2.5 text-left">Class</th>
            <th className="px-3 py-2.5 text-left">Admission</th>
            <th className="px-3 py-2.5 text-left">Father</th>
            <th className="px-3 py-2.5 text-left">Mother</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((r) => {
            const hasErr = r.errors.length > 0;
            return (
              <tr
                key={r.rowIdx}
                className={cn(hasErr && "bg-rose-500/5")}
              >
                <td className="px-3 py-2 align-top">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                    {hasErr ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="grid size-5 place-items-center rounded-full bg-rose-500/15 text-rose-600">
                            <AlertTriangle className="size-3" />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="right" className="max-w-xs">
                          <ul className="list-disc pl-4 text-left">
                            {r.errors.map((e, i) => (
                              <li key={i}>{e}</li>
                            ))}
                          </ul>
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      <CheckCircle2 className="size-3.5 text-emerald-600" />
                    )}
                    {r.rowIdx}
                  </div>
                </td>
                <td className="px-3 py-2">
                  <div className="flex gap-1.5">
                    <Input
                      value={r.firstName}
                      onChange={(e) => update(r.rowIdx, { firstName: e.target.value })}
                      className="h-8 w-24 text-xs"
                    />
                    <Input
                      value={r.lastName}
                      onChange={(e) => update(r.rowIdx, { lastName: e.target.value })}
                      className="h-8 w-24 text-xs"
                    />
                  </div>
                </td>
                <td className="px-3 py-2">
                  <Select
                    value={r.classId ?? ""}
                    onValueChange={(v) => {
                      const cls = classes.find((c) => c.id === v);
                      update(r.rowIdx, { classId: v, className: cls?.name ?? "" });
                    }}
                  >
                    <SelectTrigger className="h-8 w-32 text-xs">
                      <SelectValue placeholder="Pick…" />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </td>
                <td className="px-3 py-2">
                  <Input
                    value={r.admissionNo}
                    onChange={(e) => update(r.rowIdx, { admissionNo: e.target.value })}
                    className="h-8 w-24 text-xs tabular-nums"
                  />
                </td>
                <td className="px-3 py-2">
                  <div className="flex flex-col gap-1">
                    <Input
                      value={r.fatherName}
                      onChange={(e) => update(r.rowIdx, { fatherName: e.target.value })}
                      className="h-7 w-32 text-xs"
                      placeholder="Name"
                    />
                    <Input
                      value={r.fatherPhone}
                      onChange={(e) => update(r.rowIdx, { fatherPhone: e.target.value.replace(/\D/g, "") })}
                      className="h-7 w-32 text-xs tabular-nums"
                      placeholder="Phone"
                      maxLength={10}
                    />
                  </div>
                </td>
                <td className="px-3 py-2">
                  <div className="flex flex-col gap-1">
                    <Input
                      value={r.motherName}
                      onChange={(e) => update(r.rowIdx, { motherName: e.target.value })}
                      className="h-7 w-32 text-xs"
                      placeholder="Name"
                    />
                    <Input
                      value={r.motherPhone}
                      onChange={(e) => update(r.rowIdx, { motherPhone: e.target.value.replace(/\D/g, "") })}
                      className="h-7 w-32 text-xs tabular-nums"
                      placeholder="Phone"
                      maxLength={10}
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

