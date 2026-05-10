"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { z } from "zod";
import { Calendar as CalendarIcon, Loader2, Repeat, Sparkles, Sun, X } from "lucide-react";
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
import { MultiSelect } from "@/components/admin/multi-select";
import { Switch } from "@/app/dashboard/admin/students/switch";
import { useFormDraft } from "@/hooks/use-form-draft";
import { cn } from "@/lib/utils";
import type { CreateStructureInput, FeeFrequency } from "@/lib/fees-store";

const FREQUENCIES: { value: FeeFrequency; label: string; caption: string; icon: typeof Repeat }[] = [
  { value: "MONTHLY", label: "Monthly", caption: "Every month", icon: Repeat },
  { value: "QUARTERLY", label: "Quarterly", caption: "Every 3 months", icon: CalendarIcon },
  { value: "ANNUAL", label: "Annual", caption: "Once a year", icon: Sun },
  { value: "ONE_TIME", label: "One-time", caption: "Single charge", icon: Sparkles },
];

const schema = z.object({
  name: z.string().min(2, { message: "Naam zaroori hai" }).max(80),
  amountRupees: z
    .number({ message: "Amount daaliye" })
    .min(1, { message: "Minimum ₹1" })
    .max(10_00_000, { message: "Bahut zyada hai" }),
  frequency: z.enum(["MONTHLY", "QUARTERLY", "ANNUAL", "ONE_TIME"]),
  classIds: z.array(z.string()).min(1, { message: "Kam se kam 1 class select karein" }),
  dueDate: z.string().optional().or(z.literal("")),
  dueDayOfMonth: z.number().int().min(1).max(28).optional(),
  hasLateFee: z.boolean(),
  lateFeeRupees: z.number().int().min(0).optional(),
  graceDays: z.number().int().min(0).max(60).optional(),
  description: z.string().max(160).optional().or(z.literal("")),
});

type Values = z.infer<typeof schema>;

const DEFAULTS: Values = {
  name: "",
  amountRupees: 0,
  frequency: "QUARTERLY",
  classIds: [],
  dueDate: "",
  dueDayOfMonth: undefined,
  hasLateFee: false,
  lateFeeRupees: 50,
  graceDays: 5,
  description: "",
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classes: { id: string; name: string; studentCount: number }[];
  onSubmit: (input: CreateStructureInput) => void;
  submitting: boolean;
}

export function AddStructureDrawer({ open, onOpenChange, classes, onSubmit, submitting }: Props) {
  const draft = useFormDraft<Values>("draft.fee-structure", DEFAULTS);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULTS,
    mode: "onBlur",
  });

  React.useEffect(() => {
    if (open && draft.hydrated) form.reset(draft.initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, draft.hydrated]);

  React.useEffect(() => {
    const sub = form.watch((v) => draft.save(v as Values));
    return () => sub.unsubscribe();
  }, [form, draft]);

  function submit(v: Values) {
    onSubmit({
      name: v.name,
      amount: Math.round(v.amountRupees * 100),
      frequency: v.frequency,
      classIds: v.classIds,
      dueDate: v.dueDate ? new Date(v.dueDate).toISOString() : null,
      dueDayOfMonth: v.dueDayOfMonth ?? null,
      lateFee: v.hasLateFee && v.lateFeeRupees != null && v.graceDays != null
        ? { amount: Math.round(v.lateFeeRupees * 100), graceDays: v.graceDays }
        : null,
      description: v.description || null,
    });
    draft.clear();
    form.reset(DEFAULTS);
  }

  const watchedAmount = form.watch("amountRupees") || 0;
  const watchedFreq = form.watch("frequency");

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="ml-auto flex h-[100dvh] !max-w-2xl flex-col !rounded-l-2xl !rounded-r-none border-l">
        <DrawerHeader className="flex items-start justify-between border-b p-5">
          <div>
            <DrawerTitle className="text-xl tracking-tight">Add fee structure</DrawerTitle>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Ek baar setup, har month/quarter automatically generate.
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} aria-label="Close">
            <X className="size-4" />
          </Button>
        </DrawerHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(submit)} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-6 overflow-y-auto p-5">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fee name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Tuition Q1 2025-26" autoFocus {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="frequency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Frequency</FormLabel>
                    <FormControl>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {FREQUENCIES.map((f) => {
                          const Icon = f.icon;
                          const active = field.value === f.value;
                          return (
                            <button
                              key={f.value}
                              type="button"
                              onClick={() => field.onChange(f.value)}
                              aria-pressed={active}
                              className={cn(
                                "rounded-xl border p-3 text-left transition-all",
                                active
                                  ? "border-primary bg-primary/5 shadow-soft-sm"
                                  : "border-border bg-card hover:border-primary/40"
                              )}
                            >
                              <span
                                className={cn(
                                  "inline-grid size-7 place-items-center rounded-lg",
                                  active ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                                )}
                              >
                                <Icon className="size-3.5" />
                              </span>
                              <div className="mt-2 text-sm font-medium leading-tight">{f.label}</div>
                              <div className="text-[11px] text-muted-foreground">{f.caption}</div>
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
                name="amountRupees"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base font-semibold text-muted-foreground">
                          ₹
                        </span>
                        <Input
                          type="number"
                          min={1}
                          step={1}
                          placeholder="4500"
                          className="h-11 pl-8 text-base font-semibold tabular-nums"
                          value={field.value ? field.value.toString() : ""}
                          onChange={(e) => field.onChange(e.target.value === "" ? 0 : Number(e.target.value))}
                        />
                        {watchedAmount > 0 && (
                          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground tabular-nums">
                            ≈ {new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(watchedAmount)}
                          </span>
                        )}
                      </div>
                    </FormControl>
                    <FormDescription>
                      Per {watchedFreq === "ONE_TIME" ? "student" : watchedFreq.toLowerCase()} charge.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="classIds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Applies to classes</FormLabel>
                    <FormControl>
                      <MultiSelect
                        options={classes.map((c) => ({ value: c.id, label: c.name, hint: `${c.studentCount} students` }))}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select classes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due date</FormLabel>
                    <FormDescription>
                      First/next due date. Recurring frequencies auto-extend from here.
                    </FormDescription>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Late fee toggle */}
              <FormField
                control={form.control}
                name="hasLateFee"
                render={({ field }) => (
                  <FormItem>
                    <div className="rounded-xl border bg-card p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <FormLabel className="text-sm">Charge late fee</FormLabel>
                          <FormDescription>Grace period ke baad auto-add hota hai.</FormDescription>
                        </div>
                        <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Late fee toggle" />
                      </div>
                      {field.value && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-4 grid grid-cols-2 gap-3"
                        >
                          <FormField
                            control={form.control}
                            name="lateFeeRupees"
                            render={({ field: lf }) => (
                              <FormItem>
                                <FormLabel className="text-xs">Late fee (₹)</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    min={0}
                                    step={1}
                                    className="tabular-nums"
                                    value={lf.value ?? 0}
                                    onChange={(e) => lf.onChange(Number(e.target.value))}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="graceDays"
                            render={({ field: gd }) => (
                              <FormItem>
                                <FormLabel className="text-xs">Grace days</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    min={0}
                                    max={60}
                                    step={1}
                                    className="tabular-nums"
                                    value={gd.value ?? 0}
                                    onChange={(e) => gd.onChange(Number(e.target.value))}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </motion.div>
                      )}
                    </div>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Books, stationery, lab fee" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="border-t bg-background/95 px-5 py-3 backdrop-blur">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-muted-foreground">Draft auto-saved</span>
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="glow" disabled={submitting} className="min-w-36">
                    {submitting ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                    {submitting ? "Creating..." : "Create"}
                  </Button>
                </div>
              </div>
            </div>
          </form>
        </Form>
      </DrawerContent>
    </Drawer>
  );
}
