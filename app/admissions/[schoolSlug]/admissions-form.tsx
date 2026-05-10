"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileText,
  Loader2,
  Lock,
  Paperclip,
  PartyPopper,
  School,
  Upload,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { PublicSchoolDTO } from "@/lib/admissions-store";
import {
  markAdmissionFeePaid,
  submitAdmissionApplication,
} from "@/app/actions/admissions";

const STEPS = [
  { code: "child", label: "Child details", icon: Baby },
  { code: "parent", label: "Parent details", icon: User },
  { code: "documents", label: "Documents", icon: FileText },
  { code: "review", label: "Review & pay", icon: CreditCard },
] as const;

type StepCode = (typeof STEPS)[number]["code"];

type DocSlot = { label: string; required: boolean; fileName?: string; dataUrl?: string };

function rupees(paise: number) {
  return `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

interface FormState {
  child: {
    firstName: string;
    lastName: string;
    dob: string;
    gender: "MALE" | "FEMALE" | "OTHER" | "";
    bloodGroup: string;
    aadhaarLast4: string;
    previousSchool: string;
    previousClass: string;
  };
  applyingFor: {
    grade: number | "";
  };
  parent: {
    fatherName: string;
    motherName: string;
    primaryPhone: string;
    altPhone: string;
    email: string;
    occupation: string;
    address: string;
    city: string;
    pincode: string;
  };
}

export function AdmissionsForm({ school }: { school: PublicSchoolDTO }) {
  const [step, setStep] = React.useState<StepCode>("child");
  const [data, setData] = React.useState<FormState>({
    child: {
      firstName: "",
      lastName: "",
      dob: "",
      gender: "",
      bloodGroup: "",
      aadhaarLast4: "",
      previousSchool: "",
      previousClass: "",
    },
    applyingFor: { grade: "" },
    parent: {
      fatherName: "",
      motherName: "",
      primaryPhone: "",
      altPhone: "",
      email: "",
      occupation: "",
      address: "",
      city: school.city.split(",")[0]?.trim() ?? "",
      pincode: "",
    },
  });

  const [docs, setDocs] = React.useState<DocSlot[]>([
    { label: "Birth Certificate", required: true },
    { label: "Aadhaar Card", required: true },
    { label: "Previous Report Card", required: false },
    { label: "Child's Photo", required: true },
  ]);

  const [submitting, setSubmitting] = React.useState(false);
  const [paying, setPaying] = React.useState(false);
  const [submitted, setSubmitted] = React.useState<{
    applicationNo: string;
    token: string;
    id: string;
    paid: boolean;
  } | null>(null);

  const stepIndex = STEPS.findIndex((s) => s.code === step);

  function update<K extends keyof FormState>(section: K, patch: Partial<FormState[K]>) {
    setData((prev) => ({ ...prev, [section]: { ...prev[section], ...patch } }));
  }

  function validateStep(code: StepCode): string | null {
    if (code === "child") {
      const c = data.child;
      if (!c.firstName.trim()) return "Child's first name is required";
      if (!c.dob) return "Date of birth is required";
      if (!c.gender) return "Please select gender";
      if (data.applyingFor.grade === "") return "Please select grade applying for";
      return null;
    }
    if (code === "parent") {
      const p = data.parent;
      if (!p.fatherName.trim() && !p.motherName.trim())
        return "Either father or mother's name is required";
      if (!/^\d{10}$/.test(p.primaryPhone))
        return "Enter a valid 10-digit phone number";
      if (!/^\S+@\S+\.\S+$/.test(p.email)) return "Enter a valid email address";
      if (!p.address.trim()) return "Address is required";
      if (!/^\d{6}$/.test(p.pincode)) return "Enter a valid 6-digit PIN code";
      return null;
    }
    if (code === "documents") {
      const missing = docs.find((d) => d.required && !d.dataUrl);
      if (missing) return `Please upload ${missing.label}`;
      return null;
    }
    return null;
  }

  function next() {
    const err = validateStep(step);
    if (err) {
      toast.error(err);
      return;
    }
    if (stepIndex < STEPS.length - 1) {
      setStep(STEPS[stepIndex + 1]!.code);
    }
  }

  function back() {
    if (stepIndex > 0) setStep(STEPS[stepIndex - 1]!.code);
  }

  async function onSubmit() {
    const err = validateStep("child") ?? validateStep("parent") ?? validateStep("documents");
    if (err) {
      toast.error(err);
      return;
    }
    setSubmitting(true);
    try {
      const result = await submitAdmissionApplication({
        child: {
          firstName: data.child.firstName.trim(),
          lastName: data.child.lastName.trim(),
          dob: data.child.dob,
          gender: data.child.gender as "MALE" | "FEMALE" | "OTHER",
          bloodGroup: data.child.bloodGroup || undefined,
          aadhaarLast4: data.child.aadhaarLast4 || undefined,
          previousSchool: data.child.previousSchool || undefined,
          previousClass: data.child.previousClass || undefined,
        },
        applyingFor: {
          grade: data.applyingFor.grade as number,
          academicYear: school.academicYear,
        },
        parent: { ...data.parent, altPhone: data.parent.altPhone || undefined, occupation: data.parent.occupation || undefined },
        documents: docs
          .filter((d) => d.dataUrl && d.fileName)
          .map((d) => ({ label: d.label, fileName: d.fileName!, url: d.dataUrl! })),
        appFeePaise: school.appFeePaise,
      });
      setSubmitted({ ...result, paid: false });
      toast.success("Application submitted! Now pay the application fee to confirm.");
    } catch (e) {
      console.error(e);
      toast.error("Couldn't submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function payNow() {
    if (!submitted) return;
    setPaying(true);
    // Demo Razorpay simulation: 1.9s success
    await new Promise((r) => setTimeout(r, 1900));
    try {
      await markAdmissionFeePaid(submitted.id);
      setSubmitted({ ...submitted, paid: true });
      toast.success("Payment successful! WhatsApp confirmation sent.");
    } catch (e) {
      console.error(e);
      toast.error("Payment failed. Please retry.");
    } finally {
      setPaying(false);
    }
  }

  if (submitted) {
    return <SuccessScreen submitted={submitted} school={school} paying={paying} onPay={payNow} />;
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Stepper */}
      <Stepper currentIndex={stepIndex} primary={school.primaryColor} />

      <motion.div
        layout
        className="mt-6 overflow-hidden rounded-3xl border bg-card shadow-soft-md"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.18 }}
            className="p-6 sm:p-8"
          >
            {step === "child" && (
              <ChildStep
                value={data.child}
                grade={data.applyingFor.grade}
                grades={school.acceptingForGrades}
                onChange={(p) => update("child", p)}
                onGradeChange={(g) => update("applyingFor", { grade: g })}
              />
            )}
            {step === "parent" && (
              <ParentStep value={data.parent} onChange={(p) => update("parent", p)} />
            )}
            {step === "documents" && <DocumentsStep docs={docs} setDocs={setDocs} />}
            {step === "review" && (
              <ReviewStep data={data} docs={docs} school={school} />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Footer nav */}
        <div className="flex items-center justify-between border-t bg-secondary/20 px-6 py-3 sm:px-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={back}
            disabled={stepIndex === 0}
            className="gap-1"
          >
            <ArrowLeft className="size-4" /> Back
          </Button>
          <span className="text-[11px] tabular-nums text-muted-foreground">
            Step {stepIndex + 1} of {STEPS.length}
          </span>
          {step !== "review" ? (
            <Button onClick={next} size="sm" className="gap-1" style={{ backgroundColor: school.primaryColor }}>
              Continue <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button onClick={onSubmit} size="sm" disabled={submitting} className="gap-1.5" style={{ backgroundColor: school.primaryColor }}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
              {submitting ? "Submitting..." : "Submit application"}
            </Button>
          )}
        </div>
      </motion.div>

      <p className="mt-4 text-center text-[11px] text-muted-foreground">
        <Lock className="mr-1 inline size-3" />
        Your data stays private. By submitting, you agree to{" "}
        <Link href="/legal/privacy" className="underline">
          our privacy policy
        </Link>
        .
      </p>
    </div>
  );
}

function Stepper({ currentIndex, primary }: { currentIndex: number; primary: string }) {
  return (
    <ol className="flex items-center gap-1.5 sm:gap-3">
      {STEPS.map((s, i) => {
        const Icon = s.icon;
        const done = i < currentIndex;
        const active = i === currentIndex;
        return (
          <li key={s.code} className="flex flex-1 items-center gap-1.5 sm:gap-3">
            <motion.div
              layout
              className={cn(
                "grid h-9 w-9 shrink-0 place-items-center rounded-full border text-xs font-bold transition-all",
                done && "border-transparent text-white",
                active && "border-transparent text-white shadow-soft-md scale-105",
                !done && !active && "border-muted-foreground/30 text-muted-foreground"
              )}
              style={done || active ? { backgroundColor: primary } : undefined}
            >
              {done ? <CheckCircle2 className="size-4" /> : <Icon className="size-4" />}
            </motion.div>
            <span
              className={cn(
                "hidden text-xs font-medium sm:block",
                active ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {s.label}
            </span>
            {i < STEPS.length - 1 && (
              <span
                className="h-px flex-1 bg-gradient-to-r transition-colors"
                style={{
                  backgroundImage: `linear-gradient(90deg, ${
                    done ? primary : "#e2e8f0"
                  }, ${active ? primary : "#e2e8f0"})`,
                }}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

// ---------- Steps ----------

function ChildStep({
  value,
  grade,
  grades,
  onChange,
  onGradeChange,
}: {
  value: FormState["child"];
  grade: FormState["applyingFor"]["grade"];
  grades: number[];
  onChange: (p: Partial<FormState["child"]>) => void;
  onGradeChange: (g: number | "") => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">About your child</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Basic details. We&apos;ll verify documents at the next step.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name" required>
          <Input
            value={value.firstName}
            onChange={(e) => onChange({ firstName: e.target.value })}
            placeholder="Aarav"
          />
        </Field>
        <Field label="Last name">
          <Input
            value={value.lastName}
            onChange={(e) => onChange({ lastName: e.target.value })}
            placeholder="Sharma"
          />
        </Field>
        <Field label="Date of birth" required>
          <Input type="date" value={value.dob} onChange={(e) => onChange({ dob: e.target.value })} />
        </Field>
        <Field label="Gender" required>
          <Select value={value.gender} onValueChange={(v) => onChange({ gender: v as "MALE" | "FEMALE" | "OTHER" })}>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MALE">Boy</SelectItem>
              <SelectItem value="FEMALE">Girl</SelectItem>
              <SelectItem value="OTHER">Other</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Applying for grade" required>
          <Select value={String(grade)} onValueChange={(v) => onGradeChange(Number(v))}>
            <SelectTrigger>
              <SelectValue placeholder="Choose grade" />
            </SelectTrigger>
            <SelectContent>
              {grades.map((g) => (
                <SelectItem key={g} value={String(g)}>
                  Grade {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Blood group">
          <Select value={value.bloodGroup} onValueChange={(v) => onChange({ bloodGroup: v })}>
            <SelectTrigger>
              <SelectValue placeholder="Optional" />
            </SelectTrigger>
            <SelectContent>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((b) => (
                <SelectItem key={b} value={b}>
                  {b}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Aadhaar (last 4 digits)">
          <Input
            value={value.aadhaarLast4}
            onChange={(e) => onChange({ aadhaarLast4: e.target.value.replace(/\D/g, "").slice(0, 4) })}
            placeholder="0000"
            maxLength={4}
          />
        </Field>
        <Field label="Previous school">
          <Input
            value={value.previousSchool}
            onChange={(e) => onChange({ previousSchool: e.target.value })}
            placeholder="If applicable"
          />
        </Field>
        <Field label="Previous class">
          <Input
            value={value.previousClass}
            onChange={(e) => onChange({ previousClass: e.target.value })}
            placeholder="e.g. UKG, Grade 4"
          />
        </Field>
      </div>
    </div>
  );
}

function ParentStep({
  value,
  onChange,
}: {
  value: FormState["parent"];
  onChange: (p: Partial<FormState["parent"]>) => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Parent / guardian details</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          We&apos;ll send updates on the primary phone via WhatsApp.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Father's name">
          <Input value={value.fatherName} onChange={(e) => onChange({ fatherName: e.target.value })} placeholder="Rajesh Sharma" />
        </Field>
        <Field label="Mother's name">
          <Input value={value.motherName} onChange={(e) => onChange({ motherName: e.target.value })} placeholder="Priya Sharma" />
        </Field>
        <Field label="Primary phone (WhatsApp)" required>
          <div className="flex">
            <span className="inline-flex items-center rounded-l-md border border-r-0 bg-secondary/30 px-3 text-xs text-muted-foreground">+91</span>
            <Input
              className="rounded-l-none"
              inputMode="numeric"
              value={value.primaryPhone}
              onChange={(e) => onChange({ primaryPhone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
              placeholder="9876543210"
              maxLength={10}
            />
          </div>
        </Field>
        <Field label="Alternate phone">
          <div className="flex">
            <span className="inline-flex items-center rounded-l-md border border-r-0 bg-secondary/30 px-3 text-xs text-muted-foreground">+91</span>
            <Input
              className="rounded-l-none"
              inputMode="numeric"
              value={value.altPhone}
              onChange={(e) => onChange({ altPhone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
              placeholder="Optional"
              maxLength={10}
            />
          </div>
        </Field>
        <Field label="Email" required>
          <Input type="email" value={value.email} onChange={(e) => onChange({ email: e.target.value })} placeholder="parent@example.com" />
        </Field>
        <Field label="Occupation">
          <Input value={value.occupation} onChange={(e) => onChange({ occupation: e.target.value })} placeholder="Engineer, Teacher..." />
        </Field>
        <Field label="Residential address" required className="sm:col-span-2">
          <Input value={value.address} onChange={(e) => onChange({ address: e.target.value })} placeholder="House no., Street, Area" />
        </Field>
        <Field label="City" required>
          <Input value={value.city} onChange={(e) => onChange({ city: e.target.value })} placeholder="Ludhiana" />
        </Field>
        <Field label="PIN code" required>
          <Input
            value={value.pincode}
            onChange={(e) => onChange({ pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })}
            placeholder="141008"
            maxLength={6}
            inputMode="numeric"
          />
        </Field>
      </div>
    </div>
  );
}

function DocumentsStep({
  docs,
  setDocs,
}: {
  docs: DocSlot[];
  setDocs: React.Dispatch<React.SetStateAction<DocSlot[]>>;
}) {
  function pickFile(idx: number, file: File) {
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File too large (max 5 MB).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDocs((prev) =>
        prev.map((d, i) =>
          i === idx ? { ...d, fileName: file.name, dataUrl: String(reader.result) } : d
        )
      );
    };
    reader.readAsDataURL(file);
  }

  function clearFile(idx: number) {
    setDocs((prev) =>
      prev.map((d, i) => (i === idx ? { ...d, fileName: undefined, dataUrl: undefined } : d))
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Upload documents</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          PDF or images, up to 5 MB each. You can update these later.
        </p>
      </div>
      <div className="grid gap-3">
        {docs.map((doc, idx) => (
          <DocSlotRow
            key={doc.label}
            doc={doc}
            onPick={(file) => pickFile(idx, file)}
            onClear={() => clearFile(idx)}
          />
        ))}
      </div>
    </div>
  );
}

function DocSlotRow({
  doc,
  onPick,
  onClear,
}: {
  doc: DocSlot;
  onPick: (file: File) => void;
  onClear: () => void;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [drag, setDrag] = React.useState(false);
  const uploaded = !!doc.dataUrl;
  return (
    <motion.div
      layout
      onDragEnter={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        const f = e.dataTransfer.files?.[0];
        if (f) onPick(f);
      }}
      className={cn(
        "group relative flex items-center gap-3 rounded-xl border p-3 transition-colors",
        drag && "border-primary bg-primary/5",
        uploaded && "border-emerald-500/30 bg-emerald-500/[0.04]"
      )}
    >
      <div
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-lg",
          uploaded ? "bg-emerald-500/15 text-emerald-700" : "bg-secondary text-muted-foreground"
        )}
      >
        {uploaded ? <CheckCircle2 className="size-5" /> : <Paperclip className="size-5" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium">{doc.label}</span>
          {doc.required && <Badge variant="outline" className="rounded-full text-[9px]">Required</Badge>}
        </div>
        <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
          {uploaded ? doc.fileName : "PDF, JPG, PNG · max 5MB"}
        </div>
      </div>
      {uploaded ? (
        <Button variant="ghost" size="icon" onClick={onClear} className="size-8" aria-label="Remove">
          <X className="size-4" />
        </Button>
      ) : (
        <>
          <input
            ref={inputRef}
            type="file"
            accept="image/*,application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onPick(f);
              e.target.value = "";
            }}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            className="gap-1.5"
          >
            <Upload className="size-3.5" /> Upload
          </Button>
        </>
      )}
    </motion.div>
  );
}

function ReviewStep({
  data,
  docs,
  school,
}: {
  data: FormState;
  docs: DocSlot[];
  school: PublicSchoolDTO;
}) {
  const uploadedDocs = docs.filter((d) => d.dataUrl);
  const childName = `${data.child.firstName} ${data.child.lastName}`.trim();
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Review your application</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Check everything is correct, then submit. You&apos;ll pay the application fee after submission.
        </p>
      </div>

      <ReviewBlock title="Child" icon={<Baby className="size-3.5" />}>
        <ReviewRow label="Name" value={childName || "—"} />
        <ReviewRow label="DOB" value={data.child.dob || "—"} />
        <ReviewRow label="Gender" value={data.child.gender || "—"} />
        <ReviewRow
          label="Applying for"
          value={data.applyingFor.grade ? `Grade ${data.applyingFor.grade} · ${school.academicYear}` : "—"}
        />
        {data.child.previousSchool && (
          <ReviewRow label="From" value={`${data.child.previousSchool}${data.child.previousClass ? ` (${data.child.previousClass})` : ""}`} />
        )}
      </ReviewBlock>

      <ReviewBlock title="Parent" icon={<User className="size-3.5" />}>
        <ReviewRow label="Father" value={data.parent.fatherName || "—"} />
        <ReviewRow label="Mother" value={data.parent.motherName || "—"} />
        <ReviewRow label="Phone" value={`+91 ${data.parent.primaryPhone}`} />
        <ReviewRow label="Email" value={data.parent.email} />
        <ReviewRow label="Address" value={`${data.parent.address}, ${data.parent.city}, ${data.parent.pincode}`} />
      </ReviewBlock>

      <ReviewBlock title="Documents" icon={<FileText className="size-3.5" />}>
        {uploadedDocs.length === 0 ? (
          <span className="text-xs text-muted-foreground">No documents uploaded</span>
        ) : (
          <ul className="space-y-1">
            {uploadedDocs.map((d) => (
              <li key={d.label} className="flex items-center gap-2 text-xs">
                <CheckCircle2 className="size-3.5 text-emerald-600" />
                <span className="font-medium">{d.label}</span>
                <span className="truncate text-muted-foreground">{d.fileName}</span>
              </li>
            ))}
          </ul>
        )}
      </ReviewBlock>

      <div
        className="rounded-2xl border-2 border-dashed p-4"
        style={{ borderColor: school.primaryColor, backgroundColor: `${school.primaryColor}08` }}
      >
        <div className="flex items-baseline justify-between">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Application fee
          </div>
          <span className="text-2xl font-extrabold tabular-nums" style={{ color: school.primaryColor }}>
            {rupees(school.appFeePaise)}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          Pay securely via Razorpay (UPI, cards, netbanking) after submitting. Refundable if application is rejected.
        </p>
      </div>
    </div>
  );
}

function ReviewBlock({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border bg-secondary/20 p-4">
      <div className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {icon}
        {title}
      </div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="truncate text-right font-medium">{value}</span>
    </div>
  );
}

function Field({
  label,
  required,
  children,
  className,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label className="text-xs font-medium">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </Label>
      {children}
    </div>
  );
}

// ---------- Success ----------

function SuccessScreen({
  submitted,
  school,
  paying,
  onPay,
}: {
  submitted: { applicationNo: string; token: string; id: string; paid: boolean };
  school: PublicSchoolDTO;
  paying: boolean;
  onPay: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 22 }}
        className="rounded-3xl border bg-card p-7 shadow-soft-md"
      >
        <div
          className="mx-auto grid size-14 place-items-center rounded-2xl"
          style={{ backgroundColor: `${school.primaryColor}18`, color: school.primaryColor }}
        >
          {submitted.paid ? <PartyPopper className="size-7" /> : <CheckCircle2 className="size-7" />}
        </div>
        <h2 className="mt-4 text-center text-xl font-bold">
          {submitted.paid ? "All set!" : "Application submitted"}
        </h2>
        <p className="mt-1 text-center text-sm text-muted-foreground">
          {submitted.paid
            ? "Welcome to the journey. We'll be in touch on WhatsApp."
            : "Pay the application fee to confirm your slot."}
        </p>

        <div className="mt-5 rounded-2xl border bg-secondary/20 p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Application number
            </span>
            <span className="font-mono text-base font-bold tabular-nums">
              {submitted.applicationNo}
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Status link
            </span>
            <Link
              href={`/admissions/status/${submitted.token}`}
              target="_blank"
              className="inline-flex items-center gap-1 truncate font-mono text-xs text-primary hover:underline"
            >
              /status/{submitted.token}
              <ExternalLink className="size-3" />
            </Link>
          </div>
        </div>

        {!submitted.paid ? (
          <Button
            onClick={onPay}
            disabled={paying}
            className="mt-5 h-12 w-full gap-2 text-base font-semibold"
            style={{ backgroundColor: school.primaryColor }}
          >
            {paying ? <Loader2 className="size-5 animate-spin" /> : <CreditCard className="size-5" />}
            {paying ? "Processing..." : `Pay ${rupees(school.appFeePaise)} now`}
          </Button>
        ) : (
          <Link
            href={`/admissions/status/${submitted.token}`}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary text-base font-semibold text-primary-foreground"
            style={{ backgroundColor: school.primaryColor, color: "white" }}
          >
            <School className="size-5" /> View status
          </Link>
        )}

        <p className="mt-3 text-center text-[11px] text-muted-foreground">
          Save your application number — you&apos;ll need it to track status.
        </p>
      </motion.div>
    </div>
  );
}
