"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Eye,
  Filter,
  LayoutGrid,
  List,
  MessageCircle,
  MoreHorizontal,
  Phone,
  Plus,
  Search,
  Pencil,
  Trash2,
  Upload,
  Users,
  X,
  ChevronLeft,
  ChevronRight,
  Power,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";
import type { ClassDTO, StudentDTO, SubjectDTO } from "@/lib/domain";
import {
  deleteStudent,
  restoreStudentAction,
  toggleStudentStatus,
} from "@/app/actions/students";
import { toast } from "@/components/ui/toast";
import { AddStudentDrawer } from "./add-student-drawer";
import { BulkImportModal } from "./bulk-import-modal";

interface Props {
  initialStudents: StudentDTO[];
  total: number;
  totalActive: number;
  totalInactive: number;
  classes: ClassDTO[];
  subjects: SubjectDTO[];
  seedAdmissionNo: string;
}

const PAGE_SIZE = 20;
const QK = ["students"] as const;

export function StudentsPageClient({
  initialStudents,
  classes,
  seedAdmissionNo,
}: Props) {
  const qc = useQueryClient();

  const { data: students = initialStudents } = useQuery<StudentDTO[]>({
    queryKey: QK,
    queryFn: async () => initialStudents,
    initialData: initialStudents,
    staleTime: 30_000,
  });

  // ----- filters / view -----
  const [rawQuery, setRawQuery] = React.useState("");
  const query = useDebouncedValue(rawQuery, 180);
  const [classFilter, setClassFilter] = React.useState<string>("all");
  const [statusFilter, setStatusFilter] = React.useState<"all" | "active" | "inactive">("all");
  const [view, setView] = React.useState<"list" | "grid">("list");
  const [page, setPage] = React.useState(1);
  const searchRef = React.useRef<HTMLInputElement>(null);

  // ----- selection (bulk) -----
  const [selected, setSelected] = React.useState<Set<string>>(new Set());

  // ----- drawers -----
  const [addOpen, setAddOpen] = React.useState(false);
  const [importOpen, setImportOpen] = React.useState(false);

  // ----- delete confirm -----
  const [pendingDelete, setPendingDelete] = React.useState<StudentDTO | null>(null);
  const [pendingBulkDelete, setPendingBulkDelete] = React.useState(false);

  // ----- filtering / pagination -----
  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (classFilter !== "all" && s.classId !== classFilter) return false;
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.admissionNo.toLowerCase().includes(q) ||
        (s.rollNo ?? "").toLowerCase().includes(q) ||
        s.parents.some((p) => p.name.toLowerCase().includes(q) || p.phone.includes(q))
      );
    });
  }, [students, query, classFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  React.useEffect(() => setPage(1), [query, classFilter, statusFilter]);

  // ----- keyboard shortcuts -----
  const [cursor, setCursor] = React.useState(0);
  React.useEffect(() => {
    setCursor(0);
  }, [query, classFilter, statusFilter, safePage]);
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      const inField = tag === "input" || tag === "textarea" || tag === "select" || (e.target as HTMLElement)?.isContentEditable;
      if (e.key === "/" && !inField) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (!inField && (e.key === "j" || e.key === "ArrowDown")) {
        e.preventDefault();
        setCursor((c) => Math.min(pageRows.length - 1, c + 1));
      } else if (!inField && (e.key === "k" || e.key === "ArrowUp")) {
        e.preventDefault();
        setCursor((c) => Math.max(0, c - 1));
      } else if (!inField && e.key === "Enter") {
        const row = pageRows[cursor];
        if (row) window.location.assign(`/dashboard/admin/students/${row.id}`);
      } else if (!inField && (e.key === "n" && e.shiftKey)) {
        e.preventDefault();
        setAddOpen(true);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [cursor, pageRows]);

  // ----- mutations -----
  const deleteMutation = useMutation({
    mutationFn: deleteStudent,
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: QK });
      const prev = qc.getQueryData<StudentDTO[]>(QK) ?? [];
      const removed = prev.find((s) => s.id === id);
      qc.setQueryData<StudentDTO[]>(QK, prev.filter((s) => s.id !== id));
      return { prev, removed };
    },
    onError: (_e, _v, ctx) => {
      if (ctx) qc.setQueryData(QK, ctx.prev);
      toast.error("Delete fail ho gaya");
    },
    onSuccess: (_r, _v, ctx) => {
      const removed = ctx?.removed;
      if (!removed) return;
      toast(`Deleted ${removed.fullName}`, {
        description: "Aap 5 second me undo kar sakte hain.",
        duration: 5000,
        action: {
          label: "Undo",
          onClick: async () => {
            const prev = qc.getQueryData<StudentDTO[]>(QK) ?? [];
            qc.setQueryData<StudentDTO[]>(QK, [removed, ...prev]);
            await restoreStudentAction(removed);
            toast.success(`${removed.firstName} restore ho gaya`);
          },
        },
      });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "active" | "inactive" }) =>
      toggleStudentStatus(id, status),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: QK });
      const prev = qc.getQueryData<StudentDTO[]>(QK) ?? [];
      qc.setQueryData<StudentDTO[]>(QK, prev.map((s) => (s.id === id ? { ...s, status } : s)));
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx) qc.setQueryData(QK, ctx.prev);
      toast.error("Status update fail ho gaya");
    },
  });

  // ----- selection handlers -----
  const allSelectedOnPage = pageRows.length > 0 && pageRows.every((r) => selected.has(r.id));
  function toggleSelectOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function toggleSelectAll() {
    setSelected((prev) => {
      const next = new Set(prev);
      const ids = pageRows.map((r) => r.id);
      const all = ids.every((id) => next.has(id));
      if (all) ids.forEach((id) => next.delete(id));
      else ids.forEach((id) => next.add(id));
      return next;
    });
  }

  async function bulkDelete() {
    const ids = Array.from(selected);
    setPendingBulkDelete(false);
    setSelected(new Set());
    const prev = qc.getQueryData<StudentDTO[]>(QK) ?? [];
    const removedRows = prev.filter((s) => ids.includes(s.id));
    qc.setQueryData<StudentDTO[]>(QK, prev.filter((s) => !ids.includes(s.id)));

    try {
      await Promise.all(ids.map((id) => deleteStudent(id)));
      toast(`Deleted ${ids.length} students`, {
        description: "Undo karein 5 second ke andar.",
        duration: 5000,
        action: {
          label: "Undo",
          onClick: async () => {
            const cur = qc.getQueryData<StudentDTO[]>(QK) ?? [];
            qc.setQueryData<StudentDTO[]>(QK, [...removedRows, ...cur]);
            await Promise.all(removedRows.map((r) => restoreStudentAction(r)));
          },
        },
      });
    } catch {
      qc.setQueryData(QK, prev);
      toast.error("Bulk delete fail ho gaya");
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Students"
        subtitle="Saare students, parents, contact, attendance — ek jagah."
        right={
          <>
            <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}>
              <Upload className="size-3.5" /> Bulk import
            </Button>
            <Button variant="glow" size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="size-4" /> Add student
            </Button>
          </>
        }
      />

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={searchRef}
            placeholder="Naam, admission no, parent phone search karein..."
            value={rawQuery}
            onChange={(e) => setRawQuery(e.target.value)}
            className="pl-10 pr-12"
            aria-label="Search students"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 select-none rounded border bg-secondary px-1.5 text-[10px] font-medium text-muted-foreground sm:inline">
            /
          </kbd>
        </div>

        {/* Filter chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <FilterChip
            active={classFilter !== "all"}
            label={classFilter === "all" ? "Class: All" : `Class: ${classes.find((c) => c.id === classFilter)?.name}`}
            onClear={classFilter !== "all" ? () => setClassFilter("all") : undefined}
          >
            <DropdownMenu>
              <DropdownMenuTrigger className="inset-0 absolute" />
              <DropdownMenuContent align="start" className="max-h-72 overflow-y-auto">
                <DropdownMenuItem onClick={() => setClassFilter("all")}>All classes</DropdownMenuItem>
                <DropdownMenuSeparator />
                {classes.map((c) => (
                  <DropdownMenuItem key={c.id} onClick={() => setClassFilter(c.id)}>
                    {c.name}
                    <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                      {c.studentCount}
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </FilterChip>

          <div className="inline-flex items-center rounded-full border bg-secondary/40 p-0.5 text-xs font-medium">
            {(["all", "active", "inactive"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                aria-pressed={statusFilter === s}
                className="relative rounded-full px-3 py-1 transition-colors"
              >
                {statusFilter === s && (
                  <motion.span
                    layoutId="status-pill"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 -z-10 rounded-full bg-background shadow-soft-sm"
                  />
                )}
                <span className={statusFilter === s ? "text-foreground" : "text-muted-foreground"}>
                  {s === "all" ? "All" : s === "active" ? "Active" : "Inactive"}
                </span>
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center rounded-full border bg-background p-0.5">
            <ViewToggleBtn active={view === "list"} onClick={() => setView("list")} aria="List view">
              <List className="size-3.5" />
            </ViewToggleBtn>
            <ViewToggleBtn active={view === "grid"} onClick={() => setView("grid")} aria="Grid view">
              <LayoutGrid className="size-3.5" />
            </ViewToggleBtn>
          </div>
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <EmptyState
          icon={query.trim() ? Search : Users}
          illustration={query.trim() ? "search" : "students"}
          title={query.trim() ? "Kuch nahi mila" : "Pehla student add karein"}
          description={
            query.trim()
              ? "Search query badal kar try karein, ya filter clear karein."
              : "Aapke school me abhi students nahi hain. Add karein ya bulk import se start karein."
          }
          action={
            !query.trim() ? (
              <Button variant="glow" onClick={() => setAddOpen(true)}>
                <Plus className="size-4" /> Add student
              </Button>
            ) : undefined
          }
          secondary={
            !query.trim() ? (
              <Button variant="outline" onClick={() => setImportOpen(true)}>
                <Upload className="size-4" /> Bulk import
              </Button>
            ) : undefined
          }
        />
      )}

      {/* Results */}
      {filtered.length > 0 && view === "list" && (
        <StudentTable
          rows={pageRows}
          allSelected={allSelectedOnPage}
          selected={selected}
          cursor={cursor}
          onToggleAll={toggleSelectAll}
          onToggleOne={toggleSelectOne}
          onDelete={(s) => setPendingDelete(s)}
          onToggleStatus={(s) =>
            toggleStatusMutation.mutate({ id: s.id, status: s.status === "active" ? "inactive" : "active" })
          }
        />
      )}

      {filtered.length > 0 && view === "grid" && (
        <motion.div
          layout
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {pageRows.map((s) => (
              <StudentGridCard
                key={s.id}
                s={s}
                selected={selected.has(s.id)}
                onSelect={() => toggleSelectOne(s.id)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Pagination */}
      {filtered.length > PAGE_SIZE && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
          <div className="text-muted-foreground tabular-nums">
            Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of{" "}
            {filtered.length}
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
            >
              <ChevronLeft className="size-3.5" />
            </Button>
            <span className="px-3 font-medium tabular-nums">
              Page {safePage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
            >
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      )}

      {/* Bulk action bar */}
      <AnimatePresence>
        {selected.size > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="fixed inset-x-0 bottom-4 z-40 mx-auto flex w-max max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border bg-background/90 px-3 py-2 shadow-soft-lg backdrop-blur-xl md:bottom-6"
            role="region"
            aria-label="Bulk actions"
          >
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              {selected.size} selected
            </span>
            <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>
              <X className="size-3.5" /> Clear
            </Button>
            <Button variant="ghost" size="sm">
              <MessageCircle className="size-3.5" /> WhatsApp
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-rose-600"
              onClick={() => setPendingBulkDelete(true)}
            >
              <Trash2 className="size-3.5" /> Delete
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drawers */}
      <AddStudentDrawer
        open={addOpen}
        onOpenChange={setAddOpen}
        classes={classes}
        seedAdmissionNo={seedAdmissionNo}
      />
      <BulkImportModal open={importOpen} onOpenChange={setImportOpen} classes={classes} />

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!pendingDelete}
        onOpenChange={(o) => !o && setPendingDelete(null)}
        title={pendingDelete ? `Delete ${pendingDelete.fullName}?` : "Delete?"}
        description="Yeh student aapke school se hata diya jayega. Aap 5 second me undo kar sakte hain."
        destructive
        confirmLabel="Yes, delete"
        pending={deleteMutation.isPending}
        onConfirm={async () => {
          if (!pendingDelete) return;
          deleteMutation.mutate(pendingDelete.id);
          setPendingDelete(null);
        }}
      />

      <ConfirmDialog
        open={pendingBulkDelete}
        onOpenChange={setPendingBulkDelete}
        title={`Delete ${selected.size} students?`}
        description="Saari rows hata di jayengi. Bulk undo bhi 5 second tak available hai."
        destructive
        confirmLabel="Yes, delete all"
        onConfirm={bulkDelete}
      />
    </div>
  );
}

function FilterChip({
  active,
  label,
  onClear,
  children,
}: {
  active: boolean;
  label: string;
  onClear?: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium",
        active ? "border-primary/40 bg-primary/5 text-primary" : "border-border bg-background text-foreground/80"
      )}
    >
      <Filter className="size-3" />
      {label}
      {onClear && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClear();
          }}
          className="rounded-full p-0.5 hover:bg-foreground/10"
          aria-label="Clear filter"
        >
          <X className="size-3" />
        </button>
      )}
      {children}
    </div>
  );
}

function ViewToggleBtn({
  children,
  active,
  onClick,
  aria,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
  aria: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      aria-label={aria}
      className={cn(
        "inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors",
        active ? "bg-primary text-primary-foreground shadow-soft-sm" : "text-muted-foreground hover:bg-secondary"
      )}
    >
      {children}
    </button>
  );
}

// ----- Table view -------------------------------------------------------

function StudentTable({
  rows,
  allSelected,
  selected,
  cursor,
  onToggleAll,
  onToggleOne,
  onDelete,
  onToggleStatus,
}: {
  rows: StudentDTO[];
  allSelected: boolean;
  selected: Set<string>;
  cursor: number;
  onToggleAll: () => void;
  onToggleOne: (id: string) => void;
  onDelete: (s: StudentDTO) => void;
  onToggleStatus: (s: StudentDTO) => void;
}) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-soft-sm">
      <div className="hidden grid-cols-[36px_minmax(0,1.5fr)_120px_minmax(0,1.4fr)_120px_64px] items-center gap-3 border-b bg-secondary/40 px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground sm:grid">
        <div>
          <Checkbox checked={allSelected} onCheckedChange={onToggleAll} aria-label="Select all on page" />
        </div>
        <div>Student</div>
        <div>Class</div>
        <div>Parent contact</div>
        <div className="text-center">Status</div>
        <div className="text-right pr-1">Actions</div>
      </div>
      <ul className="divide-y">
        <AnimatePresence mode="popLayout" initial={false}>
          {rows.map((s, i) => {
            const isCursor = i === cursor;
            const primaryParent = s.parents.find((p) => p.isPrimary) ?? s.parents[0];
            return (
              <motion.li
                layout
                key={s.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                  "group relative grid grid-cols-[36px_minmax(0,1.5fr)_120px_minmax(0,1.4fr)_120px_64px] items-center gap-3 px-4 py-3 transition-colors hover:bg-secondary/40",
                  isCursor && "bg-secondary/40 ring-1 ring-inset ring-primary/20",
                  selected.has(s.id) && "bg-primary/[0.03]"
                )}
              >
                <Checkbox
                  checked={selected.has(s.id)}
                  onCheckedChange={() => onToggleOne(s.id)}
                  aria-label={`Select ${s.fullName}`}
                />

                <Link
                  href={`/dashboard/admin/students/${s.id}`}
                  className="flex min-w-0 items-center gap-3"
                >
                  <Avatar className="size-9 border">
                    {s.avatarUrl && <AvatarImage src={s.avatarUrl} alt="" />}
                    <AvatarFallback
                      className="text-xs font-semibold text-white"
                      style={{ background: "linear-gradient(135deg, #2563EB, #1d4ed8)" }}
                    >
                      {(s.firstName[0] ?? "") + (s.lastName?.[0] ?? "")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold leading-tight">{s.fullName}</div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {s.admissionNo}
                      {s.rollNo && <> · Roll {s.rollNo}</>}
                    </div>
                  </div>
                </Link>

                <div>
                  {s.className ? (
                    <Badge variant="soft" className="rounded-md">
                      {s.classGrade}-{s.classSection}
                    </Badge>
                  ) : (
                    <span className="text-xs italic text-muted-foreground">Unassigned</span>
                  )}
                </div>

                <div className="min-w-0">
                  {primaryParent ? (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="truncate text-foreground/80">{primaryParent.name}</span>
                      <a
                        href={`https://wa.me/91${primaryParent.phone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 transition-colors hover:bg-emerald-500/20"
                        title="Open WhatsApp"
                      >
                        <WhatsAppIcon className="size-3" />
                        {primaryParent.phone}
                      </a>
                    </div>
                  ) : (
                    <span className="text-xs italic text-muted-foreground">No parent linked</span>
                  )}
                </div>

                <div className="text-center">
                  <Badge
                    variant={s.status === "active" ? "success" : "outline"}
                    className="rounded-full text-[10px] uppercase tracking-wider"
                  >
                    <span
                      className={cn(
                        "mr-1 inline-block size-1.5 rounded-full",
                        s.status === "active" ? "bg-emerald-500" : "bg-muted-foreground"
                      )}
                    />
                    {s.status}
                  </Badge>
                </div>

                {/* Quick actions */}
                <div className="flex items-center justify-end gap-0.5 text-muted-foreground">
                  <Link
                    href={`/dashboard/admin/students/${s.id}`}
                    className="grid size-7 place-items-center rounded-md opacity-0 transition-all -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 hover:bg-secondary hover:text-foreground"
                    aria-label="View"
                  >
                    <Eye className="size-3.5" />
                  </Link>
                  <Link
                    href={`/dashboard/admin/students/${s.id}?edit=1`}
                    className="grid size-7 place-items-center rounded-md opacity-0 transition-all -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 hover:bg-secondary hover:text-foreground"
                    aria-label="Edit"
                  >
                    <Pencil className="size-3.5" />
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="grid size-7 place-items-center rounded-md hover:bg-secondary"
                        aria-label="More"
                      >
                        <MoreHorizontal className="size-3.5" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {primaryParent && (
                        <DropdownMenuItem asChild>
                          <a href={`tel:+91${primaryParent.phone}`}>
                            <Phone className="size-4" /> Call parent
                          </a>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => onToggleStatus(s)}>
                        <Power className="size-4" />
                        {s.status === "active" ? "Mark inactive" : "Re-activate"}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-rose-600 focus:text-rose-600" onClick={() => onDelete(s)}>
                        <Trash2 className="size-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}

function StudentGridCard({
  s,
  selected,
  onSelect,
}: {
  s: StudentDTO;
  selected: boolean;
  onSelect: () => void;
}) {
  const primaryParent = s.parents.find((p) => p.isPrimary) ?? s.parents[0];
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.98 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "group relative rounded-xl border bg-card p-4 shadow-soft-sm transition-shadow hover:shadow-soft",
        selected && "ring-2 ring-primary/30"
      )}
    >
      <div className="absolute right-3 top-3 z-10">
        <Checkbox checked={selected} onCheckedChange={onSelect} aria-label={`Select ${s.fullName}`} />
      </div>
      <Link href={`/dashboard/admin/students/${s.id}`} className="flex items-center gap-3">
        <Avatar className="size-12 border">
          {s.avatarUrl && <AvatarImage src={s.avatarUrl} alt="" />}
          <AvatarFallback className="text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg,#2563EB,#1d4ed8)" }}>
            {(s.firstName[0] ?? "") + (s.lastName?.[0] ?? "")}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{s.fullName}</div>
          <div className="truncate text-[11px] text-muted-foreground">
            {s.admissionNo} {s.classGrade && <>· Class {s.classGrade}-{s.classSection}</>}
          </div>
        </div>
      </Link>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge variant="soft" className="rounded-md text-[10px]">
          {s.attendancePct}% present
        </Badge>
        <Badge variant={s.feeStatus === "paid" ? "success" : "warning"} className="rounded-md text-[10px] capitalize">
          {s.feeStatus}
        </Badge>
      </div>
      {primaryParent && (
        <a
          href={`https://wa.me/91${primaryParent.phone}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-emerald-500/10 py-1.5 text-[11px] font-medium text-emerald-700 transition-colors hover:bg-emerald-500/20"
        >
          <WhatsAppIcon className="size-3" /> {primaryParent.phone}
        </a>
      )}
    </motion.div>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.272-.099-.47-.149-.669.15-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.298-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 0C5.373 0 0 5.373 0 12c0 2.115.553 4.103 1.522 5.832L0 24l6.335-1.659C8.045 23.4 9.97 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
    </svg>
  );
}
