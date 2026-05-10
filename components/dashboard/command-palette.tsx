"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CalendarCheck,
  IndianRupee,
  Megaphone,
  MessageSquare,
  Plus,
  Search,
  Settings,
  UserRoundPlus,
  Sparkles,
  History,
} from "lucide-react";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { flatNavItems, type NavRole } from "./nav-config";

interface Ctx {
  open: boolean;
  setOpen: (v: boolean) => void;
  toggle: () => void;
}

const CommandCtx = React.createContext<Ctx | null>(null);

export function useCommandPalette() {
  const ctx = React.useContext(CommandCtx);
  if (!ctx) throw new Error("useCommandPalette must be used inside CommandPaletteProvider");
  return ctx;
}

const RECENT_KEY = "vidiyasetu.cmdk.recent";

type RecentItem = {
  id: string;
  label: string;
  href: string;
};

interface CommandPaletteProviderProps {
  children: React.ReactNode;
  role: NavRole;
}

export function CommandPaletteProvider({ children, role }: CommandPaletteProviderProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [recents, setRecents] = React.useState<RecentItem[]>([]);

  // ⌘K / Ctrl+K to toggle
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      if (raw) setRecents(JSON.parse(raw) as RecentItem[]);
    } catch {
      // ignore
    }
  }, []);

  const pushRecent = React.useCallback((item: RecentItem) => {
    setRecents((prev) => {
      const next = [item, ...prev.filter((r) => r.id !== item.id)].slice(0, 5);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const go = React.useCallback(
    (href: string, label: string, id: string) => {
      pushRecent({ id, label, href });
      setOpen(false);
      router.push(href);
    },
    [router, pushRecent]
  );

  const navItems = flatNavItems(role);

  // Mock student/class search results — wired to DB in later iteration
  const directorySamples = [
    { type: "student", name: "Aarav Sharma", meta: "Class 10-A · DAV1001", href: "/dashboard/students?q=Aarav" },
    { type: "student", name: "Diya Verma", meta: "Class 9-A · DAV1002", href: "/dashboard/students?q=Diya" },
    { type: "class", name: "Class 10-A", meta: "40 students · Sunita Sharma", href: "/dashboard/classes" },
    { type: "teacher", name: "Anjali Kapoor", meta: "HOD Science · 9876500003", href: "/dashboard/teachers" },
  ];

  const quickActions =
    role === "admin"
      ? [
          { id: "act:add-student", icon: <UserRoundPlus className="size-4" />, label: "Add student", shortcut: "S", href: "/dashboard/students?new=1" },
          { id: "act:mark-attendance", icon: <CalendarCheck className="size-4" />, label: "Mark attendance", shortcut: "A", href: "/dashboard/attendance" },
          { id: "act:collect-fees", icon: <IndianRupee className="size-4" />, label: "Collect fees", shortcut: "F", href: "/dashboard/fees?new=1" },
          { id: "act:send-notice", icon: <Megaphone className="size-4" />, label: "Send notice", shortcut: "N", href: "/dashboard/notices?new=1" },
          { id: "act:whatsapp-broadcast", icon: <MessageSquare className="size-4" />, label: "WhatsApp broadcast", shortcut: "W", href: "/dashboard/notices?new=1&channel=wa" },
        ]
      : role === "teacher"
      ? [
          { id: "act:t-attendance", icon: <CalendarCheck className="size-4" />, label: "Mark today's attendance", shortcut: "A", href: "/teacher/attendance" },
          { id: "act:t-homework", icon: <Plus className="size-4" />, label: "Assign homework", shortcut: "H", href: "/teacher/homework?new=1" },
          { id: "act:t-marks", icon: <Sparkles className="size-4" />, label: "Enter marks", shortcut: "M", href: "/teacher/marks" },
        ]
      : [
          { id: "act:p-attendance", icon: <CalendarCheck className="size-4" />, label: "View attendance", shortcut: "A", href: "/parent/attendance" },
          { id: "act:p-fees", icon: <IndianRupee className="size-4" />, label: "Pay fees", shortcut: "F", href: "/parent/fees" },
          { id: "act:p-results", icon: <Sparkles className="size-4" />, label: "Latest results", shortcut: "R", href: "/parent/results" },
        ];

  const ctx: Ctx = { open, setOpen, toggle: () => setOpen((o) => !o) };

  return (
    <CommandCtx.Provider value={ctx}>
      {children}

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search ya command type karein... (e.g. 'add student')" />
        <CommandList>
          <CommandEmpty>Kuch nahi mila — try a different keyword.</CommandEmpty>

          {recents.length > 0 && (
            <>
              <CommandGroup heading="Recent">
                {recents.map((r) => (
                  <CommandItem
                    key={r.id}
                    onSelect={() => go(r.href, r.label, r.id)}
                  >
                    <History className="size-4 text-muted-foreground" />
                    {r.label}
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandSeparator />
            </>
          )}

          <CommandGroup heading="Quick actions">
            {quickActions.map((a) => (
              <CommandItem key={a.id} onSelect={() => go(a.href, a.label, a.id)}>
                {a.icon}
                {a.label}
                {a.shortcut && <CommandShortcut>{a.shortcut}</CommandShortcut>}
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Navigate">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <CommandItem
                  key={item.href}
                  onSelect={() => go(item.href, item.label, `nav:${item.href}`)}
                >
                  <Icon className="size-4" />
                  {item.label}
                  {item.hindiHint && (
                    <span className="ml-auto text-xs text-muted-foreground">{item.hindiHint}</span>
                  )}
                </CommandItem>
              );
            })}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Directory">
            {directorySamples.map((d) => (
              <CommandItem
                key={d.name}
                onSelect={() => go(d.href, d.name, `dir:${d.name}`)}
              >
                <Search className="size-4 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm">{d.name}</div>
                  <div className="truncate text-[11px] text-muted-foreground">{d.meta}</div>
                </div>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                  {d.type}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Settings">
            <CommandItem onSelect={() => go("/dashboard/settings", "Settings", "nav:settings")}>
              <Settings className="size-4" />
              Open settings
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </CommandCtx.Provider>
  );
}
