"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Loader2, Sparkles, X } from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { MultiSelect } from "@/components/admin/multi-select";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { classSchema, type ClassFormValues } from "@/lib/schemas";
import type { ClassDTO, SubjectDTO, TeacherDTO } from "@/lib/domain";
import { useFormDraft } from "@/hooks/use-form-draft";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjects: SubjectDTO[];
  teachers: TeacherDTO[];
  existingClasses: ClassDTO[];
  onSubmit: (input: { name: string; grade: number; section: string; classTeacherId?: string | null; subjectIds: string[] }) => void;
  submitting: boolean;
}

const DEFAULTS: ClassFormValues = {
  grade: 8,
  section: "A",
  classTeacherId: "",
  subjectIds: [],
};

export function AddClassDrawer({
  open,
  onOpenChange,
  subjects,
  teachers,
  existingClasses,
  onSubmit,
  submitting,
}: Props) {
  const draft = useFormDraft<ClassFormValues>("draft.class", DEFAULTS);

  const form = useForm<ClassFormValues>({
    resolver: zodResolver(classSchema),
    defaultValues: DEFAULTS,
    mode: "onBlur",
  });

  // Hydrate from draft when drawer opens
  React.useEffect(() => {
    if (open && draft.hydrated) form.reset(draft.initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, draft.hydrated]);

  // Auto-save on changes
  React.useEffect(() => {
    const sub = form.watch((value) => draft.save(value as ClassFormValues));
    return () => sub.unsubscribe();
  }, [form, draft]);

  function submit(values: ClassFormValues) {
    const name = `Class ${values.grade} - ${values.section}`;
    onSubmit({
      name,
      grade: values.grade,
      section: values.section,
      classTeacherId: values.classTeacherId || null,
      subjectIds: values.subjectIds,
    });
    draft.clear();
    form.reset(DEFAULTS);
  }

  // Detect duplicates client-side for friendly inline warning
  const duplicateName = React.useMemo(() => {
    const grade = Number(form.watch("grade"));
    const section = form.watch("section")?.trim().toUpperCase();
    if (!grade || !section) return null;
    return existingClasses.find((c) => c.grade === grade && c.section.toUpperCase() === section)
      ? `Class ${grade} - ${section}`
      : null;
  }, [form, existingClasses]);

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="ml-auto !max-w-xl !rounded-l-2xl !rounded-r-none border-l data-[state=open]:!slide-in-from-right">
        <DrawerHeader className="flex items-start justify-between border-b p-5">
          <div>
            <DrawerTitle className="text-xl tracking-tight">Add new class</DrawerTitle>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Naya section start karein. Aap ise baad me bhi edit kar sakte hain.
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} aria-label="Close">
            <X className="size-4" />
          </Button>
        </DrawerHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(submit)} className="flex h-full flex-col">
            <div className="flex-1 overflow-y-auto p-5">
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="grade"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Grade</FormLabel>
                        <FormControl>
                          <Select value={String(field.value)} onValueChange={(v) => field.onChange(Number(v))}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select grade" />
                            </SelectTrigger>
                            <SelectContent>
                              {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
                                <SelectItem key={g} value={String(g)}>
                                  Class {g}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="section"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Section</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="A"
                            maxLength={2}
                            {...field}
                            onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {duplicateName && (
                  <div className="rounded-lg border border-amber-200/70 bg-amber-50/60 px-3 py-2 text-xs text-amber-900 dark:border-amber-900/30 dark:bg-amber-950/20 dark:text-amber-200">
                    <span className="font-medium">Heads up:</span> {duplicateName} already exists. Either change the section or pick a different grade.
                  </div>
                )}

                <FormField
                  control={form.control}
                  name="classTeacherId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Class teacher</FormLabel>
                      <FormDescription>Optional. Aap baad me bhi assign kar sakte hain.</FormDescription>
                      <FormControl>
                        <Select
                          value={field.value || ""}
                          onValueChange={(v) => field.onChange(v === "__none__" ? "" : v)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select class teacher" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="__none__">— None —</SelectItem>
                            {teachers.map((t) => (
                              <SelectItem key={t.id} value={t.id}>
                                <span className="inline-flex items-center gap-2">
                                  <Avatar className="size-5 border">
                                    {t.avatarUrl && <AvatarImage src={t.avatarUrl} alt="" />}
                                    <AvatarFallback className="text-[8px]">
                                      {(t.firstName[0] ?? "") + (t.lastName?.[0] ?? "")}
                                    </AvatarFallback>
                                  </Avatar>
                                  {t.fullName} <span className="text-muted-foreground">· {t.designation}</span>
                                </span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="subjectIds"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subjects</FormLabel>
                      <FormDescription>
                        Yeh subjects iss class ke liye taught honge.
                      </FormDescription>
                      <FormControl>
                        <MultiSelect
                          options={subjects.map((s) => ({ value: s.id, label: s.name, hint: s.code }))}
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Select subjects"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="rounded-xl border bg-secondary/40 p-4"
                >
                  <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Preview</div>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <Sparkles className="size-4 text-primary" />
                    <span className="text-lg font-semibold tracking-tight">
                      Class {form.watch("grade") || "—"} - {form.watch("section") || "—"}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {form.watch("subjectIds")?.length || 0} subjects
                    {form.watch("classTeacherId") && (
                      <>
                        {" · "}
                        {teachers.find((t) => t.id === form.watch("classTeacherId"))?.fullName}
                      </>
                    )}
                  </div>
                </motion.div>
              </div>
            </div>

            <div className="border-t bg-background/95 p-5 backdrop-blur">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">Draft auto-saved</span>
                <div className="flex items-center gap-2">
                  <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="glow" disabled={submitting} className="min-w-32">
                    {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
                    {submitting ? "Creating..." : "Create class"}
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
