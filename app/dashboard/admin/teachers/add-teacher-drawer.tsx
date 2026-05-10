"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Loader2, Sparkles, X } from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { AvatarUpload } from "@/components/admin/avatar-upload";
import { MultiSelect } from "@/components/admin/multi-select";
import { teacherSchema, type TeacherFormValues } from "@/lib/schemas";
import { useFormDraft } from "@/hooks/use-form-draft";
import type { ClassDTO, SubjectDTO, TeacherInput } from "@/lib/domain";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjects: SubjectDTO[];
  classes: ClassDTO[];
  onSubmit: (values: TeacherInput) => void;
  submitting: boolean;
}

const DEFAULTS: TeacherFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  employeeId: "",
  designation: "",
  qualification: "",
  joinedAt: new Date().toISOString().slice(0, 10),
  subjectIds: [],
  classIds: [],
  avatarUrl: "",
};

export function AddTeacherDrawer({ open, onOpenChange, subjects, classes, onSubmit, submitting }: Props) {
  const draft = useFormDraft<TeacherFormValues>("draft.add-teacher", DEFAULTS);

  const form = useForm<TeacherFormValues>({
    resolver: zodResolver(teacherSchema),
    defaultValues: DEFAULTS,
    mode: "onBlur",
  });

  React.useEffect(() => {
    if (open && draft.hydrated) form.reset(draft.initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, draft.hydrated]);

  React.useEffect(() => {
    const sub = form.watch((v) => draft.save(v as TeacherFormValues));
    return () => sub.unsubscribe();
  }, [form, draft]);

  function submit(values: TeacherFormValues) {
    onSubmit({
      firstName: values.firstName,
      lastName: values.lastName || undefined,
      email: values.email || undefined,
      phone: values.phone,
      employeeId: values.employeeId || undefined,
      designation: values.designation || undefined,
      qualification: values.qualification || undefined,
      joinedAt: values.joinedAt || undefined,
      subjectIds: values.subjectIds,
      classIds: values.classIds,
      avatarUrl: values.avatarUrl || undefined,
    });
    draft.clear();
    form.reset(DEFAULTS);
  }

  const initials = `${form.watch("firstName")?.[0] ?? ""}${form.watch("lastName")?.[0] ?? ""}`.toUpperCase();

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="ml-auto flex h-[100dvh] !max-w-2xl flex-col !rounded-l-2xl !rounded-r-none border-l">
        <DrawerHeader className="flex items-start justify-between border-b p-5">
          <div>
            <DrawerTitle className="text-xl tracking-tight">Add a new teacher</DrawerTitle>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Personal details, subjects, aur classes — sab ek form me.
            </p>
          </div>
          <Button variant="ghost" size="icon" aria-label="Close" onClick={() => onOpenChange(false)}>
            <X className="size-4" />
          </Button>
        </DrawerHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(submit)} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-6 overflow-y-auto p-5">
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
                        <Input placeholder="Sunita" {...field} />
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
                        <Input placeholder="Sharma" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="sunita@school.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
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

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="employeeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Employee ID</FormLabel>
                      <FormControl>
                        <Input placeholder="EMP105" {...field} />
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
                      <FormLabel>Joining date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="designation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Designation</FormLabel>
                    <FormControl>
                      <Input placeholder="Senior Teacher / HOD Mathematics / etc." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="qualification"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Qualification</FormLabel>
                    <FormControl>
                      <Input placeholder="M.Sc., B.Ed" {...field} />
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
                    <FormDescription>Yeh teacher kaun se subjects padhayegi.</FormDescription>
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

              <FormField
                control={form.control}
                name="classIds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Classes</FormLabel>
                    <FormDescription>Optional — kaun si classes ke liye assign hai.</FormDescription>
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
            </div>

            <div className="border-t bg-background/95 px-5 py-3 backdrop-blur">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">Draft auto-saved</span>
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="glow" disabled={submitting} className="min-w-32">
                    {submitting ? (
                      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-flex items-center gap-2">
                        <Loader2 className="size-4 animate-spin" /> Saving...
                      </motion.span>
                    ) : (
                      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-flex items-center gap-2">
                        <Sparkles className="size-4" /> Add teacher
                      </motion.span>
                    )}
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
