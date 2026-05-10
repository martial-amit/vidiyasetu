"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Building2, GraduationCap, Search } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { schoolStepSchema, type SchoolStepValues, StepNav } from "../onboarding-flow";
import { INDIAN_CITIES } from "@/lib/indian-cities";
import { cn } from "@/lib/utils";

interface Props {
  value: SchoolStepValues;
  onValid: (v: SchoolStepValues) => void;
}

const TYPES = [
  { v: "SCHOOL" as const, label: "School", caption: "Class 1-12", icon: <Building2 className="size-4" /> },
  { v: "COLLEGE" as const, label: "College", caption: "UG/PG", icon: <GraduationCap className="size-4" /> },
];

const BOARDS = [
  { v: "CBSE" as const, label: "CBSE" },
  { v: "ICSE" as const, label: "ICSE" },
  { v: "STATE" as const, label: "State Board" },
  { v: "IB" as const, label: "IB" },
  { v: "CAMBRIDGE" as const, label: "Cambridge" },
  { v: "NIOS" as const, label: "NIOS" },
  { v: "OTHER" as const, label: "Other" },
];

export function StepSchool({ value, onValid }: Props) {
  const form = useForm<SchoolStepValues>({
    resolver: zodResolver(schoolStepSchema),
    defaultValues: value,
    mode: "onBlur",
  });

  return (
    <div>
      <Heading title="Aapka school 🏫" subtitle="Basic info se start karte hain — ye sab baad me bhi edit kar sakte hain." />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onValid)} className="mt-8 space-y-6">
          <FormField
            control={form.control}
            name="schoolName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>School ka naam</FormLabel>
                <FormControl>
                  <Input placeholder="DAV Public School, Ludhiana" autoFocus {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Type</FormLabel>
                <FormControl>
                  <div className="grid grid-cols-2 gap-3">
                    {TYPES.map((t) => (
                      <ChipCard
                        key={t.v}
                        active={field.value === t.v}
                        onClick={() => field.onChange(t.v)}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              "grid size-8 place-items-center rounded-lg",
                              field.value === t.v
                                ? "bg-primary text-primary-foreground"
                                : "bg-secondary text-foreground/70"
                            )}
                          >
                            {t.icon}
                          </span>
                          <div className="text-left">
                            <div className="text-sm font-medium leading-tight">{t.label}</div>
                            <div className="text-[11px] text-muted-foreground">{t.caption}</div>
                          </div>
                        </div>
                      </ChipCard>
                    ))}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="board"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Board</FormLabel>
                <FormControl>
                  <div className="flex flex-wrap gap-2">
                    {BOARDS.map((b) => (
                      <Chip
                        key={b.v}
                        active={field.value === b.v}
                        onClick={() => field.onChange(b.v)}
                      >
                        {b.label}
                      </Chip>
                    ))}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="city"
            render={({ field }) => <CityField field={field} />}
          />

          <StepNav primaryLabel="Continue" />
        </form>
      </Form>
    </div>
  );
}

// ----- Bits ---------------------------------------------------------------

export function Heading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-2"
    >
      <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
        {title}
      </h1>
      <p className="max-w-xl text-balance text-base text-muted-foreground">{subtitle}</p>
    </motion.div>
  );
}

function ChipCard({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-xl border bg-card px-4 py-3 text-left transition-all",
        "hover:border-primary/40 hover:shadow-soft-sm",
        active ? "border-primary/50 bg-primary/5 shadow-soft-sm" : "border-border"
      )}
    >
      {children}
    </button>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-10 rounded-full border px-4 text-sm font-medium transition-all",
        active
          ? "border-primary bg-primary text-primary-foreground shadow-soft-sm"
          : "border-border bg-background hover:border-primary/40 hover:bg-primary/5"
      )}
    >
      {children}
    </button>
  );
}

// City autocomplete
type CityFieldProps = { field: { value: string; onChange: (v: string) => void; onBlur: () => void; name: string } };

function CityField({ field }: CityFieldProps) {
  const [open, setOpen] = React.useState(false);
  const [highlight, setHighlight] = React.useState(0);
  const wrapRef = React.useRef<HTMLDivElement>(null);

  const matches = React.useMemo(() => {
    const q = field.value.trim().toLowerCase();
    if (!q) return INDIAN_CITIES.slice(0, 8);
    return INDIAN_CITIES.filter((c) => c.toLowerCase().includes(q)).slice(0, 8);
  }, [field.value]);

  React.useEffect(() => {
    function onDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  return (
    <FormItem>
      <FormLabel>City</FormLabel>
      <FormControl>
        <div ref={wrapRef} className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            <Search className="size-4" />
          </span>
          <Input
            value={field.value}
            onChange={(e) => {
              field.onChange(e.target.value);
              setOpen(true);
              setHighlight(0);
            }}
            onFocus={() => setOpen(true)}
            onBlur={field.onBlur}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setHighlight((h) => Math.min(h + 1, matches.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setHighlight((h) => Math.max(h - 1, 0));
              } else if (e.key === "Enter" && open && matches[highlight]) {
                e.preventDefault();
                field.onChange(matches[highlight]!);
                setOpen(false);
              } else if (e.key === "Escape") {
                setOpen(false);
              }
            }}
            placeholder="Ludhiana, Indore, Patna..."
            className="pl-10"
            autoComplete="off"
          />
          {open && matches.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="absolute z-20 mt-1.5 w-full overflow-hidden rounded-lg border bg-popover p-1 shadow-soft"
            >
              {matches.map((c, i) => (
                <button
                  key={c}
                  type="button"
                  onMouseEnter={() => setHighlight(i)}
                  onClick={() => {
                    field.onChange(c);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm",
                    i === highlight ? "bg-accent text-accent-foreground" : "text-foreground/85"
                  )}
                >
                  <Search className="size-3 text-muted-foreground" />
                  {c}
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </FormControl>
      <FormMessage />
    </FormItem>
  );
}
