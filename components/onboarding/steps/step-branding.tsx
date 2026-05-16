"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { ImagePlus, Pencil, Trash2 } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { brandingStepSchema, type BrandingStepValues, StepNav } from "../onboarding-flow";
import { Heading } from "./step-organisation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Props {
  value: BrandingStepValues;
  onValid: (v: BrandingStepValues) => void;
  onBack: () => void;
}

const PRESET_COLORS = [
  "#2563EB", // vidiyasetu blue
  "#0EA5E9",
  "#10B981",
  "#8B5CF6",
  "#F59E0B",
  "#EF4444",
  "#EC4899",
  "#0F172A",
];

export function StepBranding({ value, onValid, onBack }: Props) {
  const form = useForm<BrandingStepValues>({
    resolver: zodResolver(brandingStepSchema),
    defaultValues: value,
    mode: "onBlur",
  });

  return (
    <div>
      <Heading
        title="Logo & branding 🎨"
        subtitle="Your organisation's identity — used on PDF receipts, report cards, and WhatsApp messages."
      />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onValid)} className="mt-8 space-y-6">
          <FormField
            control={form.control}
            name="logoDataUrl"
            render={({ field }) => <LogoUpload field={field} />}
          />

          <FormField
            control={form.control}
            name="primaryColor"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Primary color</FormLabel>
                <FormDescription>Buttons, badges, and highlights will use this colour.</FormDescription>
                <FormControl>
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {PRESET_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => field.onChange(c)}
                          className={cn(
                            "size-10 rounded-full ring-offset-background transition-all",
                            field.value.toLowerCase() === c.toLowerCase()
                              ? "ring-2 ring-foreground/80 ring-offset-2 scale-110"
                              : "hover:scale-105 ring-1 ring-border"
                          )}
                          style={{ backgroundColor: c }}
                          aria-label={`Pick color ${c}`}
                          aria-pressed={field.value.toLowerCase() === c.toLowerCase()}
                        />
                      ))}
                      <label className="ml-2 inline-flex items-center gap-2 rounded-full border bg-background px-3 py-2 text-sm font-medium">
                        <input
                          type="color"
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                          className="h-5 w-5 cursor-pointer rounded-full border-0 bg-transparent p-0"
                        />
                        <span className="font-mono text-xs tabular-nums">{field.value.toUpperCase()}</span>
                      </label>
                    </div>

                    {/* live preview */}
                    <div
                      className="rounded-xl border p-4"
                      style={{ borderColor: `${field.value}33` }}
                    >
                      <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Live preview
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className="rounded-full px-3 py-1 text-xs font-medium text-white"
                          style={{ backgroundColor: field.value }}
                        >
                          Free Demo
                        </span>
                        <span
                          className="rounded-full px-3 py-1 text-xs font-medium"
                          style={{
                            backgroundColor: `${field.value}1A`,
                            color: field.value,
                          }}
                        >
                          82% present
                        </span>
                        <button
                          type="button"
                          className="rounded-lg px-4 py-2 text-sm font-medium text-white shadow-soft-sm"
                          style={{ backgroundColor: field.value }}
                        >
                          Save changes
                        </button>
                      </div>
                    </div>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <StepNav primaryLabel="Continue" onBack={onBack} />
        </form>
      </Form>
    </div>
  );
}

// ----- Logo dropzone -----------------------------------------------------

function LogoUpload({
  field,
}: {
  field: { value: string | undefined; onChange: (v: string | undefined) => void; name: string };
}) {
  const [drag, setDrag] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const onFile = (file?: File) => {
    if (!file) return;
    if (!/^image\//.test(file.type)) return;
    const reader = new FileReader();
    reader.onload = () => field.onChange(reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <FormItem>
      <FormLabel>Logo</FormLabel>
      <FormDescription>
        PNG / SVG / JPG. Square recommended. Max 2 MB.
      </FormDescription>
      <FormControl>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            onFile(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            "relative flex items-center gap-5 rounded-xl border-2 border-dashed p-5 transition-colors",
            drag ? "border-primary/60 bg-primary/5" : "border-border bg-secondary/40"
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/svg+xml,image/jpeg,image/jpg,image/webp"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />

          {field.value ? (
            <motion.div
              layout
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="size-20 shrink-0 overflow-hidden rounded-xl border bg-background"
            >
              {/* User-uploaded data URL — Next/Image needs a known domain. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={field.value} alt="School logo preview" className="h-full w-full object-cover" />
            </motion.div>
          ) : (
            <div className="grid size-20 shrink-0 place-items-center rounded-xl border bg-background text-muted-foreground">
              <ImagePlus className="size-7" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium">
              {field.value ? "Logo uploaded — looks great!" : "Drag & drop, ya click karke upload karein"}
            </div>
            <div className="text-xs text-muted-foreground">
              Aap logo skip bhi kar sakte hain — baad me Settings se add hoga.
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
                <Pencil className="size-3.5" /> {field.value ? "Replace" : "Choose file"}
              </Button>
              {field.value && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => field.onChange(undefined)}
                  className="text-muted-foreground"
                >
                  <Trash2 className="size-3.5" /> Remove
                </Button>
              )}
            </div>
          </div>
        </div>
      </FormControl>
      <FormMessage />
    </FormItem>
  );
}
