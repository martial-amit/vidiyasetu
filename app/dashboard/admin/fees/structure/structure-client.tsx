"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  Copy,
  Layers,
  MoreHorizontal,
  Pencil,
  Plus,
  Send,
  Trash2,
  Users as UsersIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/admin/empty-state";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { toast } from "@/components/ui/toast";
import { applyFeeStructure, createFeeStructure, deleteFeeStructure } from "@/app/actions/fees";
import type { FeeFrequency, FeeStructureDTO } from "@/lib/fees-store";
import { formatINR, formatDate } from "@/lib/utils";
import { AddStructureDrawer } from "./add-structure-drawer";

interface ClassLite {
  id: string;
  name: string;
  studentCount: number;
}

interface Props {
  initialStructures: FeeStructureDTO[];
  classes: ClassLite[];
}

const QK = ["fee-structures"] as const;

const FREQ_LABEL: Record<FeeFrequency, string> = {
  MONTHLY: "Monthly",
  QUARTERLY: "Quarterly",
  ANNUAL: "Annual",
  ONE_TIME: "One-time",
};

const FREQ_TONE: Record<FeeFrequency, string> = {
  MONTHLY: "bg-primary/10 text-primary",
  QUARTERLY: "bg-violet-500/10 text-violet-600",
  ANNUAL: "bg-amber-500/10 text-amber-600",
  ONE_TIME: "bg-emerald-500/10 text-emerald-600",
};

export function StructurePageClient({ initialStructures, classes }: Props) {
  const qc = useQueryClient();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [pendingDelete, setPendingDelete] = React.useState<FeeStructureDTO | null>(null);

  const { data: structures = initialStructures } = useQuery<FeeStructureDTO[]>({
    queryKey: QK,
    queryFn: async () => initialStructures,
    initialData: initialStructures,
    staleTime: 30_000,
  });

  const createMutation = useMutation({
    mutationFn: createFeeStructure,
    onSuccess: (created) => {
      qc.setQueryData<FeeStructureDTO[]>(QK, (prev = []) => [created, ...prev]);
      toast.success(`${created.name} created`, {
        description: `Parents notified via WhatsApp.`,
      });
      setDrawerOpen(false);
    },
    onError: () => toast.error("Create fail ho gaya"),
  });

  const applyMutation = useMutation({
    mutationFn: applyFeeStructure,
    onSuccess: (r, structureId) => {
      qc.setQueryData<FeeStructureDTO[]>(QK, (prev = []) =>
        prev.map((s) => (s.id === structureId ? { ...s, appliedToCount: s.appliedToCount + r.created } : s))
      );
      toast.success(`${r.created} student fee rows banaye`, {
        description: "Bills generate ho gaye. Collection screen me dikhenge.",
      });
    },
    onError: () => toast.error("Apply fail ho gaya"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteFeeStructure,
    onMutate: async (structureId: string) => {
      await qc.cancelQueries({ queryKey: QK });
      const prev = qc.getQueryData<FeeStructureDTO[]>(QK) ?? [];
      qc.setQueryData<FeeStructureDTO[]>(QK, prev.filter((s) => s.id !== structureId));
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx) qc.setQueryData(QK, ctx.prev);
      toast.error("Delete fail");
    },
    onSuccess: () => toast.success("Deleted"),
  });

  const isEmpty = structures.length === 0;

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight">Fee structures</h2>
          <p className="text-xs text-muted-foreground">Recurring fees & one-time charges. Apply to specific classes.</p>
        </div>
        <Button onClick={() => setDrawerOpen(true)} variant="glow" size="sm">
          <Plus className="size-4" /> Add fee structure
        </Button>
      </div>

      {isEmpty ? (
        <EmptyState
          icon={Layers}
          illustration="classes"
          title="Fee structure setup karein"
          description="Tuition, transport, annual charges — har ek ke liye structure banaiye, fir ek click me classes me apply ho jayega."
          action={
            <Button variant="glow" size="lg" onClick={() => setDrawerOpen(true)}>
              <Plus className="size-4" /> Add first structure
            </Button>
          }
        />
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {structures.map((s) => (
              <motion.div
                layout
                key={s.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: -8 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -4 }}
                className="group relative overflow-hidden rounded-2xl border bg-card p-5 shadow-soft-sm transition-shadow hover:shadow-soft"
              >
                <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-28 bg-gradient-to-b from-primary/[0.06] to-transparent" />

                <div className="relative flex items-start justify-between">
                  <div>
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${FREQ_TONE[s.frequency]}`}>
                      {FREQ_LABEL[s.frequency]}
                    </span>
                    <h3 className="mt-2 text-sm font-semibold leading-tight">{s.name}</h3>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-secondary" aria-label="More">
                        <MoreHorizontal className="size-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => applyMutation.mutate(s.id)}>
                        <Send className="size-4" /> Apply to students
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Pencil className="size-4" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Copy className="size-4" /> Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-rose-600 focus:text-rose-600" onClick={() => setPendingDelete(s)}>
                        <Trash2 className="size-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="relative mt-3 flex items-baseline gap-1.5">
                  <span className="text-3xl font-semibold tracking-tight tabular-nums">
                    {formatINR(s.amount / 100)}
                  </span>
                  <span className="text-xs text-muted-foreground">/ {FREQ_LABEL[s.frequency].toLowerCase()}</span>
                </div>

                {s.description && (
                  <p className="relative mt-1.5 text-xs text-muted-foreground">{s.description}</p>
                )}

                <div className="relative mt-4 flex flex-wrap gap-1.5">
                  {s.classes.slice(0, 4).map((c) => (
                    <Badge key={c.id} variant="soft" className="rounded-md">
                      {c.name}
                    </Badge>
                  ))}
                  {s.classes.length > 4 && (
                    <Badge variant="outline" className="rounded-md">+{s.classes.length - 4}</Badge>
                  )}
                </div>

                <div className="relative mt-4 grid grid-cols-2 gap-3 border-t pt-4 text-xs">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <UsersIcon className="size-3.5" />
                    <span className="font-medium tabular-nums text-foreground">{s.appliedToCount}</span>
                    <span>applied</span>
                  </div>
                  {s.dueDate && (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <CalendarDays className="size-3.5" />
                      <span>Due {formatDate(s.dueDate, { short: true })}</span>
                    </div>
                  )}
                  {s.lateFee && (
                    <div className="col-span-2 inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2 py-1 text-[11px] text-amber-700">
                      Late fee {formatINR(s.lateFee.amount / 100)} after {s.lateFee.graceDays}-day grace
                    </div>
                  )}
                </div>

                <div className="relative mt-4 flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => applyMutation.mutate(s.id)}
                    disabled={applyMutation.isPending}
                    className="flex-1"
                  >
                    <Send className="size-3.5" /> Apply to students
                  </Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <AddStructureDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        classes={classes}
        onSubmit={(input) => createMutation.mutate(input)}
        submitting={createMutation.isPending}
      />

      <ConfirmDialog
        open={!!pendingDelete}
        onOpenChange={(o) => !o && setPendingDelete(null)}
        title={pendingDelete ? `Delete "${pendingDelete.name}"?` : "Delete?"}
        description="Iss structure ko hata diya jayega. Already collected payments safe rahenge."
        confirmLabel="Yes, delete"
        destructive
        pending={deleteMutation.isPending}
        onConfirm={() => {
          if (!pendingDelete) return;
          deleteMutation.mutate(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </>
  );
}
