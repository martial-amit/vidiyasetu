"use client";

import * as React from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Sparkles,
  X,
  User,
  GraduationCap,
  Users as UsersIcon,
  Calendar as CalendarIcon,
} from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "./switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { AvatarUpload } from "@/components/admin/avatar-upload";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fullStudentSchema, type StudentFormValues } from "@/lib/schemas";
import { useFormDraft } from "@/hooks/use-form-draft";
import { cn, formatDate } from "@/lib/utils";
import type { ClassDTO, StudentDTO } from "@/lib/domain";
import { createStudent } from "@/app/actions/students";
import { toast } from "@/components/ui/toast";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classes: ClassDTO[];
  seedAdmissionNo: string;
}

const STEPS = [
  { id: "basic", label: "Basic info", caption: "Photo & identity", icon: User },
  { id: "academic", label: "Academic", caption: "Class & roll", icon: GraduationCap },
  { id: "parents", label: "Parents", caption: "Contact details", icon: UsersIcon },
] as const;

const QK = ["students"] as const;

const DEFAULTS: StudentFormValues = {
  firstName: "",
  lastName: "",
  dob: "",
  gender: undefined,
  bloodGroup: "",
  avatarUrl: "",
  admissionNo: "",
  classId: "",
  rollNo: "",
  joinedAt: new Date().toISOString().slice(0, 10),
  parents: {
    father: { name: "", phone: "", relation: "FATHER" },
    mother: undefined,
    primary: "father",
    address: "",
    sameAddress: true,
  },
};

type FormType = UseFormReturn<StudentFormValues>;

export function AddStudentDrawer({ open, onOpenChange, classes, seedAdmissionNo }: Props) {
  const qc = useQueryClient();
  const [step, setStep] = React.useState(0);
  const [direction, setDirection] = React.useState<1 | -1>(1);
  const [success, setSuccess] = React.useState(false);

  const draft = useFormDraft<StudentFormValues>("draft.add-student", {
    ...DEFAULTS,
    admissionNo: seedAdmissionNo,
  });

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(fullStudentSchema),
    defaultValues: { ...DEFAULTS, admissionNo: seedAdmissionNo },
    mode: "onBlur",
  });

  React.useEffect(() => {
    if (open && draft.hydrated) form.reset(draft.initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, draft.hydrated]);

  React.useEffect(() => {
    const sub = form.watch((v) => draft.save(v as StudentFormValues));
    return () => sub.unsubscribe();
  }, [form, draft]);

  const stepFields: Record<number, string[]> = {
    0: ["firstName", "lastName", "dob", "gender", "bloodGroup", "avatarUrl"],
    1: ["admissionNo", "classId", "rollNo", "joinedAt"],
    2: [
      "parents.father.name",
      "parents.father.phone",
      "parents.mother.name",
      "parents.mother.phone",
      "parents.address",
      "parents.primary",
    ],
  };

  async function next() {
    const fields = stepFields[step] as never[];
    const ok = await form.trigger(fields);
    if (!ok) return;
    setDirection(1);
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }
  function back() {
    setDirection(-1);
    setStep((s) => Math.max(0, s - 1));
  }

  const mutation = useMutation({
    mutationFn: createStudent,
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: QK });
      const prev = qc.getQueryData<StudentDTO[]>(QK) ?? [];
      const cls = classes.find((c) => c.id === input.classId);
      const optimistic: StudentDTO = {
        id: `temp_${Date.now()}`,
        admissionNo: input.admissionNo,
        rollNo: input.rollNo ?? null,
        firstName: input.firstName,
        lastName: input.lastName ?? null,
        fullName: [input.firstName, input.lastName].filter(Boolean).join(" "),
        classId: cls?.id ?? null,
        className: cls?.name ?? null,
        classGrade: cls?.grade ?? null,
        classSection: cls?.section ?? null,
        gender: input.gender ?? null,
        dob: input.dob ?? null,
        bloodGroup: input.bloodGroup ?? null,
        avatarUrl: input.avatarUrl ?? null,
        phone: input.phone ?? null,
        address: input.address ?? null,
        status: "active",
        joinedAt: input.joinedAt ?? new Date().toISOString(),
        parents: input.parents.map((p, i) => ({
          id: `tmp_p_${i}`,
          name: p.name,
          phone: p.phone,
          relation: p.relation,
          isPrimary: p.isPrimary ?? false,
        })),
        attendancePct: 100,
        feeStatus: "pending",
        lastMarksPct: 0,
      };
      qc.setQueryData<StudentDTO[]>(QK, [optimistic, ...prev]);
      return { prev, optimisticId: optimistic.id };
    },
    onError: (_e, _v, ctx) => {
      if (ctx) qc.setQueryData(QK, ctx.prev);
      toast.error("Add nahi ho paya", {
        description: "Internet check karein aur dobara try karein. Problem rahe to support contact karein.",
      });
    },
    onSuccess: (result, _v, ctx) => {
      // Roll back optimistic insert when validation rejects (duplicate
      // admission no, missing phone, etc.). Toast surfaces the specific
      // reason so the user can fix the form rather than re-submitting blindly.
      if (!result.ok) {
        if (ctx) qc.setQueryData(QK, ctx.prev);
        const friendly: Record<typeof result.code, string> = {
          DUPLICATE_ADMISSION_NO: "Yeh admission number pehle se kisi student ka hai. Naya number try karein.",
          MISSING_FIRST_NAME: "Pehla naam zaroori hai.",
          MISSING_ADMISSION_NO: "Admission number zaroori hai.",
          INVALID_PHONE: "Parent ka phone 10-digit Indian mobile number hona chahiye.",
          MISSING_PARENT: "Kam se kam ek parent ka contact dijiye.",
        };
        toast.error("Save nahi ho paya", { description: friendly[result.code] ?? result.message });
        return;
      }
      const created = result.student;
      qc.setQueryData<StudentDTO[]>(QK, (prev = []) =>
        [created, ...prev.filter((s) => s.id !== ctx?.optimisticId)]
      );
      toast.success(`${created.firstName} added successfully 🎉`);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onOpenChange(false);
        setStep(0);
        form.reset({ ...DEFAULTS, admissionNo: created.admissionNo });
        draft.clear();
      }, 1500);
    },
  });

  function submit(values: StudentFormValues) {
    const parents: { name: string; phone: string; relation: "FATHER" | "MOTHER" | "GUARDIAN"; isPrimary?: boolean }[] = [];
    if (values.parents.father?.name) {
      parents.push({
        name: values.parents.father.name,
        phone: values.parents.father.phone,
        relation: "FATHER",
        isPrimary: values.parents.primary === "father",
      });
    }
    if (values.parents.mother?.name) {
      parents.push({
        name: values.parents.mother.name,
        phone: values.parents.mother.phone,
        relation: "MOTHER",
        isPrimary: values.parents.primary === "mother",
      });
    }
    mutation.mutate({
      firstName: values.firstName,
      lastName: values.lastName || undefined,
      classId: values.classId || null,
      rollNo: values.rollNo || undefined,
      admissionNo: values.admissionNo,
      gender: values.gender,
      dob: values.dob || undefined,
      bloodGroup: values.bloodGroup || undefined,
      avatarUrl: values.avatarUrl || undefined,
      address: values.parents.address || undefined,
      joinedAt: values.joinedAt || undefined,
      parents,
    });
  }

  const canFinish = step === STEPS.length - 1;
  const firstName = form.watch("firstName") ?? "";
  const lastName = form.watch("lastName") ?? "";
  const initials = `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
  const avatarUrl = form.watch("avatarUrl");

  return (
    <Drawer open={open} onOpenChange={onOpenChange} dismissible={!success}>
      <DrawerContent className="ml-auto flex h-[100dvh] !max-w-2xl flex-col !rounded-l-2xl !rounded-r-none border-l">
        <DrawerHeader className="flex items-start justify-between gap-3 border-b p-5">
          <div>
            <DrawerTitle className="text-xl tracking-tight">Add a new student</DrawerTitle>
            <p className="mt-0.5 text-sm text-muted-foreground">
              3 quick steps. Aapka draft auto-save hota hai.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Avatar className="size-10 border">
              {avatarUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={avatarUrl} alt="" className="size-full object-cover" />
              ) : (
                <AvatarFallback className="text-xs font-semibold text-white" style={{ background: "linear-gradient(135deg,#2563EB,#1d4ed8)" }}>
                  {initials || "+"}
                </AvatarFallback>
              )}
            </Avatar>
            <Button variant="ghost" size="icon" aria-label="Close" onClick={() => onOpenChange(false)}>
              <X className="size-4" />
            </Button>
          </div>
        </DrawerHeader>

        <Stepper step={step} />

        <Form {...form}>
          <form onSubmit={form.handleSubmit(submit)} className="relative flex flex-1 flex-col overflow-hidden">
            <div className="relative flex-1 overflow-y-auto px-5 py-6">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={step}
                  custom={direction}
                  initial={{ opacity: 0, x: direction * 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction * -50 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  {step === 0 && <StepBasic form={form} initials={initials} />}
                  {step === 1 && <StepAcademic form={form} classes={classes} />}
                  {step === 2 && <StepParents form={form} />}
                </motion.div>
              </AnimatePresence>
            </div>

            <Footer step={step} canFinish={canFinish} pending={mutation.isPending} onBack={back} onNext={next} />
            <SuccessOverlay show={success} />
          </form>
        </Form>
      </DrawerContent>
    </Drawer>
  );
}

function Stepper({ step }: { step: number }) {
  return (
    <div className="border-b px-5 py-4">
      <ol className="flex items-center gap-2">
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          const status: "done" | "current" | "todo" = i < step ? "done" : i === step ? "current" : "todo";
          return (
            <React.Fragment key={s.id}>
              <li className="flex items-center gap-2.5">
                <motion.span
                  animate={{
                    backgroundColor:
                      status === "todo" ? "hsl(var(--muted))" : "hsl(var(--primary))",
                    color: status === "todo" ? "hsl(var(--muted-foreground))" : "white",
                  }}
                  className="grid size-8 place-items-center rounded-full"
                >
                  {status === "done" ? <CheckCircle2 className="size-4" /> : <Icon className="size-4" />}
                </motion.span>
                <div className="hidden sm:block">
                  <div className="text-sm font-medium leading-tight">{s.label}</div>
                  <div className="text-[11px] text-muted-foreground">{s.caption}</div>
                </div>
              </li>
              {i < STEPS.length - 1 && (
                <div className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={false}
                    animate={{ width: i < step ? "100%" : "0%" }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-y-0 left-0 bg-primary"
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </div>
  );
}

function Footer({
  step,
  canFinish,
  pending,
  onBack,
  onNext,
}: {
  step: number;
  canFinish: boolean;
  pending: boolean;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <div className="border-t bg-background/95 px-5 py-3 backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] text-muted-foreground">
          Draft auto-saved · Step {step + 1} of {STEPS.length}
        </span>
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" onClick={onBack} disabled={step === 0 || pending}>
            <ArrowLeft className="size-4" /> Back
          </Button>
          {!canFinish ? (
            <Button type="button" onClick={onNext} variant="glow" className="min-w-32">
              Next <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button type="submit" variant="glow" disabled={pending} className="min-w-36">
              <AnimatePresence mode="wait" initial={false}>
                {pending ? (
                  <motion.span key="p" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin" /> Saving...
                  </motion.span>
                ) : (
                  <motion.span key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-2">
                    <Sparkles className="size-4" /> Save student
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function SuccessOverlay({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 grid place-items-center bg-background/70 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 240, damping: 18 }}
            className="rounded-2xl border bg-card p-8 text-center shadow-soft-lg"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.05, type: "spring", stiffness: 240, damping: 14 }}
              className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-500 text-white shadow-glow"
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
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
                />
              </svg>
            </motion.div>
            <div className="mt-4 text-lg font-semibold">Student added!</div>
            <p className="mt-1 text-sm text-muted-foreground">List me upar add ho gaya hai.</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ----- Step bodies (top-level so types resolve) ---------------------------

function StepBasic({ form, initials }: { form: FormType; initials: string }) {
  const today = new Date();
  const dob = form.watch("dob");
  return (
    <div className="space-y-6">
      <FormField
        control={form.control}
        name="avatarUrl"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Photo</FormLabel>
            <FormControl>
              <AvatarUpload
                value={field.value || undefined}
                onChange={(v) => field.onChange(v ?? "")}
                initials={initials || undefined}
                size="size-24"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="firstName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>First name</FormLabel>
              <FormControl>
                <Input
                  placeholder="Aarav"
                  {...field}
                  onChange={(e) => field.onChange(autoCapitalize(e.target.value))}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="lastName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Last name</FormLabel>
              <FormControl>
                <Input
                  placeholder="Sharma"
                  {...field}
                  onChange={(e) => field.onChange(autoCapitalize(e.target.value))}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="dob"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date of birth</FormLabel>
              <FormControl>
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className={cn(
                        "flex h-11 w-full items-center justify-between rounded-md border border-input bg-background px-3 text-sm transition-colors hover:border-foreground/20",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? formatDate(field.value) : "Select DOB"}
                      <CalendarIcon className="size-4 opacity-60" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      captionLayout="dropdown-buttons"
                      fromYear={today.getFullYear() - 25}
                      toYear={today.getFullYear()}
                      selected={dob ? new Date(dob) : undefined}
                      onSelect={(d) => field.onChange(d ? d.toISOString().slice(0, 10) : "")}
                      disabled={{ after: today }}
                    />
                  </PopoverContent>
                </Popover>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="bloodGroup"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Blood group</FormLabel>
              <FormControl>
                <Select value={field.value || ""} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                      <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="gender"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Gender</FormLabel>
            <FormControl>
              <div className="flex flex-wrap gap-2">
                {(["MALE", "FEMALE", "OTHER"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => field.onChange(g)}
                    aria-pressed={field.value === g}
                    className={cn(
                      "h-10 rounded-full border px-4 text-sm font-medium transition-all",
                      field.value === g
                        ? "border-primary bg-primary text-primary-foreground shadow-soft-sm"
                        : "border-border bg-background hover:border-primary/40 hover:bg-primary/5"
                    )}
                  >
                    {g === "MALE" ? "Boy" : g === "FEMALE" ? "Girl" : "Other"}
                  </button>
                ))}
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}

function StepAcademic({ form, classes }: { form: FormType; classes: ClassDTO[] }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="admissionNo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Admission number</FormLabel>
              <FormDescription>Auto-generated. Editable.</FormDescription>
              <FormControl>
                <Input placeholder="DAV1031" {...field} className="tabular-nums" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="rollNo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Roll number</FormLabel>
              <FormControl>
                <Input placeholder="07" {...field} className="tabular-nums" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="classId"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Class</FormLabel>
            <FormDescription>Select karein jisme student admission le raha hai.</FormDescription>
            <FormControl>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {classes.map((c) => {
                  const active = field.value === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => field.onChange(c.id)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-xl border p-3 text-left transition-all",
                        active
                          ? "border-primary bg-primary/5 shadow-soft-sm"
                          : "border-border bg-card hover:border-primary/40 hover:shadow-soft-sm"
                      )}
                    >
                      <div className="text-sm font-semibold leading-tight">{c.name}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {c.studentCount} students
                        {c.classTeacherName && <> · {c.classTeacherName}</>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="joinedAt"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Admission date</FormLabel>
            <FormControl>
              <Input type="date" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}

function StepParents({ form }: { form: FormType }) {
  return (
    <div className="space-y-6">
      <ParentBlock prefix="parents.father" label="Father's details" form={form} relation="FATHER" />
      <ParentBlock prefix="parents.mother" label="Mother's details" form={form} relation="MOTHER" />

      <FormField
        control={form.control}
        name="parents.primary"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Primary contact</FormLabel>
            <FormDescription>Yeh number par hum WhatsApp + calls bhejenge.</FormDescription>
            <FormControl>
              <div className="flex gap-2">
                {(["father", "mother"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => field.onChange(p)}
                    aria-pressed={field.value === p}
                    className={cn(
                      "h-10 rounded-full border px-4 text-sm font-medium capitalize transition-all",
                      field.value === p
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:border-primary/40"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="parents.address"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Address</FormLabel>
            <FormControl>
              <Input placeholder="H. No. 123, Model Town, Ludhiana" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}

function ParentBlock({
  prefix,
  label,
  form,
  relation,
}: {
  prefix: "parents.father" | "parents.mother";
  label: string;
  form: FormType;
  relation: "FATHER" | "MOTHER";
}) {
  const isMother = relation === "MOTHER";
  const enabled = isMother ? !!form.watch("parents.mother") : true;

  function toggle(on: boolean) {
    if (on) {
      form.setValue(
        "parents.mother",
        { name: "", phone: "", relation: "MOTHER" },
        { shouldValidate: false }
      );
    } else {
      form.setValue("parents.mother", undefined);
    }
  }

  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold">{label}</div>
          <div className="text-[11px] text-muted-foreground">
            {isMother ? "Optional. Add karna recommended hai." : "Primary contact recommended."}
          </div>
        </div>
        {isMother && <Switch checked={enabled} onCheckedChange={toggle} aria-label="Toggle mother details" />}
      </div>
      {(!isMother || enabled) && (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField
            control={form.control}
            name={`${prefix}.name` as `parents.father.name`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder={isMother ? "Sunita Sharma" : "Ramesh Sharma"}
                    {...field}
                    onChange={(e) => field.onChange(autoCapitalize(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name={`${prefix}.phone` as `parents.father.phone`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mobile</FormLabel>
                <FormControl>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 select-none rounded bg-secondary px-1.5 py-0.5 text-xs font-semibold tabular-nums text-muted-foreground">
                      +91
                    </span>
                    <Input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={10}
                      className="pl-14 tabular-nums"
                      placeholder="98765 43210"
                      {...field}
                      onChange={(e) => field.onChange(e.target.value.replace(/\D/g, ""))}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      )}
      <input
        type="hidden"
        {...form.register(`${prefix}.relation` as `parents.father.relation`, { value: relation })}
      />
    </div>
  );
}

function autoCapitalize(s: string) {
  return s
    .split(/(\s+)/)
    .map((w) => (w.match(/^\s+$/) ? w : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
    .join("");
}
