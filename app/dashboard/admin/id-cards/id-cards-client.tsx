"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { Download, IdCard, Palette, Printer, QrCode, Sparkles } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/dashboard/page-header";
import type { IdCardConfig } from "@/components/id-cards/id-card-pdf";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toast";

// @react-pdf/renderer pulls in pdfkit which has Node-style streams that blow
// up the dev server during SSR/HMR. Loading it client-only keeps the page
// stable; the button shows a tiny placeholder for a beat before hydration.
const IdCardBulkDownload = dynamic(
  () => import("@/components/id-cards/id-card-pdf").then((m) => m.IdCardBulkDownload),
  { ssr: false }
);

interface StudentLite {
  id: string;
  fullName: string;
  admissionNo: string;
  rollNo: string | null;
  className: string | null;
  classId: string | null;
  bloodGroup: string | null;
  avatarUrl: string | null;
  parentPhone: string | null;
}

interface Props {
  classes: { id: string; name: string }[];
  allStudents: StudentLite[];
}

const PRESET_COLORS = ["#2563EB", "#10B981", "#8B5CF6", "#F59E0B", "#EF4444", "#06B6D4", "#0F172A"];

export function IdCardsClient({ classes, allStudents }: Props) {
  const [classFilter, setClassFilter] = React.useState<string>("all");
  const [search, setSearch] = React.useState("");
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set(allStudents.map((s) => s.id)));
  const [color, setColor] = React.useState("#2563EB");
  const [schoolName, setSchoolName] = React.useState("DAV Public School, Ludhiana");
  const [schoolAddress, setSchoolAddress] = React.useState("Pakhowal Road, Ludhiana, Punjab 141008");

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return allStudents.filter((s) => {
      if (classFilter !== "all" && s.classId !== classFilter) return false;
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.admissionNo.toLowerCase().includes(q) ||
        (s.rollNo ?? "").toLowerCase().includes(q)
      );
    });
  }, [allStudents, classFilter, search]);

  const selectedStudents = allStudents.filter((s) => selected.has(s.id));

  function toggleAllOnPage() {
    setSelected((prev) => {
      const next = new Set(prev);
      const allSelected = filtered.every((s) => next.has(s.id));
      filtered.forEach((s) => (allSelected ? next.delete(s.id) : next.add(s.id)));
      return next;
    });
  }

  const config: IdCardConfig = {
    schoolName,
    schoolAddress,
    primaryColor: color,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="ID Cards"
        subtitle="Bulk-print A4 sheets, 10 cards per page, QR-coded for verification."
      />

      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        {/* Sidebar — design + selected count */}
        <aside className="space-y-4">
          <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1.5">
              <Palette className="size-3.5" />
              Card design
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-muted-foreground">Header color</label>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      aria-pressed={color === c}
                      className={cn(
                        "size-8 rounded-full ring-offset-background transition-all",
                        color === c ? "ring-2 ring-foreground/80 ring-offset-2 scale-110" : "ring-1 ring-border hover:scale-105"
                      )}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                  <label className="ml-1 inline-flex items-center gap-1 rounded-full border bg-background px-2 py-1.5 text-[11px]">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value.toUpperCase())}
                      className="h-4 w-4 cursor-pointer rounded-full border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-[10px] tabular-nums">{color}</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-muted-foreground">School name</label>
                <Input className="mt-1.5 h-9 text-xs" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-muted-foreground">Address</label>
                <Input className="mt-1.5 h-9 text-xs" value={schoolAddress} onChange={(e) => setSchoolAddress(e.target.value)} />
              </div>
            </div>
          </div>

          {/* Live preview */}
          <CardPreview color={color} schoolName={schoolName} sample={allStudents[0]} />

          <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
            <div className="flex items-baseline justify-between">
              <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Generate</div>
              <Badge variant="soft" className="rounded-full text-[10px] tabular-nums">
                {selectedStudents.length} selected
              </Badge>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {selectedStudents.length} cards · {Math.ceil(selectedStudents.length / 10)} A4 pages
            </p>
            <IdCardBulkDownload
              students={selectedStudents}
              config={config}
              className={cn(
                "mt-3 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-soft-sm transition-colors hover:bg-primary/90 disabled:opacity-50",
                selectedStudents.length === 0 && "pointer-events-none opacity-50"
              )}
              fileName={`VidiyaSetu-ID-Cards-${schoolName.split(",")[0]?.replace(/\s+/g, "-")}.pdf`}
            >
              {({ loading }) => (
                <>
                  {loading ? <QrCode className="size-4 animate-pulse" /> : <Download className="size-4" />}
                  {loading ? "Generating QR + PDF..." : "Download A4 sheet"}
                </>
              )}
            </IdCardBulkDownload>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2 w-full"
              onClick={() => {
                window.print();
                toast.info("Use Save as PDF in print dialog for the cleanest cut.");
              }}
            >
              <Printer className="size-3.5" /> Print preview
            </Button>
          </div>
        </aside>

        {/* Student picker */}
        <div className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Input
              placeholder="Naam, admission no search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1"
            />
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="h-10 rounded-md border bg-background px-3 text-sm"
            >
              <option value="all">All classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <Button variant="outline" size="sm" onClick={toggleAllOnPage}>
              {filtered.every((s) => selected.has(s.id)) ? "Unselect" : "Select"} all visible
            </Button>
          </div>

          <div className="overflow-hidden rounded-2xl border bg-card shadow-soft-sm">
            <ul className="divide-y">
              {filtered.map((s) => {
                const isSel = selected.has(s.id);
                return (
                  <motion.li
                    key={s.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={cn(
                      "flex items-center gap-3 px-4 py-2.5 transition-colors",
                      isSel ? "bg-primary/[0.03]" : "hover:bg-secondary/30"
                    )}
                  >
                    <Checkbox
                      checked={isSel}
                      onCheckedChange={(c) => {
                        setSelected((prev) => {
                          const next = new Set(prev);
                          if (c) next.add(s.id);
                          else next.delete(s.id);
                          return next;
                        });
                      }}
                      aria-label={s.fullName}
                    />
                    <Avatar className="size-8 border">
                      {s.avatarUrl && <AvatarImage src={s.avatarUrl} alt="" />}
                      <AvatarFallback className="text-[10px]">{s.fullName[0]}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{s.fullName}</div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        {s.admissionNo} · {s.className ?? "—"}
                        {s.rollNo && <> · Roll {s.rollNo}</>}
                      </div>
                    </div>
                    {s.bloodGroup && (
                      <Badge variant="destructive" className="rounded-full text-[10px] tabular-nums">
                        {s.bloodGroup}
                      </Badge>
                    )}
                  </motion.li>
                );
              })}
              {filtered.length === 0 && (
                <li className="px-4 py-12 text-center text-sm text-muted-foreground">No students match.</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function CardPreview({ color, schoolName, sample }: { color: string; schoolName: string; sample?: StudentLite }) {
  if (!sample) return null;
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <div className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1.5">
        <IdCard className="size-3.5" /> Live preview
      </div>
      <motion.div
        key={`${color}-${schoolName}`}
        initial={{ opacity: 0.7, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="overflow-hidden rounded-xl border bg-white text-slate-900 shadow-soft-sm"
        style={{ aspectRatio: "1.585 / 1" }}
      >
        <div
          className="flex items-center gap-2 px-3 py-2 text-white"
          style={{ backgroundColor: color }}
        >
          <span className="grid size-5 place-items-center rounded bg-white text-[8px] font-bold" style={{ color }}>S</span>
          <span className="truncate text-[10px] font-bold">{schoolName}</span>
        </div>
        <div className="flex gap-2.5 p-3">
          <div className="size-14 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100">
            {sample.avatarUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={sample.avatarUrl} alt="" className="h-full w-full object-cover" />
            )}
          </div>
          <div className="min-w-0 flex-1 text-[8px] leading-relaxed">
            <div className="truncate text-[10px] font-bold text-slate-900">{sample.fullName}</div>
            <div className="text-slate-600">Class · <span className="font-semibold text-slate-900">{sample.className}</span></div>
            <div className="text-slate-600">Adm. · <span className="font-semibold text-slate-900">{sample.admissionNo}</span></div>
            {sample.bloodGroup && <div className="text-slate-600">Blood · <span className="font-semibold text-rose-600">{sample.bloodGroup}</span></div>}
          </div>
          <div className="grid size-9 place-items-center rounded bg-slate-100 text-slate-400">
            <Sparkles className="size-3" />
          </div>
        </div>
      </motion.div>
      <p className="mt-2 text-[10px] text-muted-foreground">
        Real PDF includes a scannable QR — preview shows a placeholder.
      </p>
    </div>
  );
}
