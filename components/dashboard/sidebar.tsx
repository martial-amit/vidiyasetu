"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, type Transition } from "framer-motion";
import { ChevronsLeft, ChevronsRight, LogOut, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useSidebarCollapsed } from "./sidebar-state";
import { getNavForOrg, type NavItem, type NavRole } from "./nav-config";
import { useOrganisation } from "@/components/providers/organisation-provider";

interface SidebarProps {
  role: NavRole;
  schoolName: string;
  schoolLogo?: string | null;
  primaryColor?: string | null;
}

const SLIDE: Transition = { duration: 0.28, ease: [0.16, 1, 0.3, 1] };

export function Sidebar({ role, schoolName, schoolLogo, primaryColor }: SidebarProps) {
  const { collapsed, toggle } = useSidebarCollapsed();
  const { org } = useOrganisation();
  const groups = React.useMemo(() => getNavForOrg(role, org), [role, org]);

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 252 }}
      transition={SLIDE}
      className="sticky top-0 hidden h-dvh shrink-0 border-r bg-card md:flex md:flex-col"
      aria-label="Primary"
    >
      <SchoolHeader collapsed={collapsed} schoolName={schoolName} schoolLogo={schoolLogo} primaryColor={primaryColor} />

      <nav className="flex-1 overflow-y-auto px-3 py-3">
        <ul className="space-y-1.5">
          {groups.map((g, gi) => (
            <li key={gi} className="space-y-1">
              {g.label && !collapsed && (
                <div className="mt-3 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {g.label}
                </div>
              )}
              {g.label && collapsed && gi > 0 && <div className="mx-2 my-2 h-px bg-border/70" />}
              <ul className="space-y-0.5">
                {g.items.map((item) => (
                  <li key={item.href}>
                    <SidebarItem item={item} collapsed={collapsed} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t p-3">
        <button
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="group flex h-10 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          {collapsed ? <ChevronsRight className="size-4" /> : <ChevronsLeft className="size-4" />}
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="truncate"
              >
                Collapse
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}

function SchoolHeader({
  collapsed,
  schoolName,
  schoolLogo,
  primaryColor,
}: {
  collapsed: boolean;
  schoolName: string;
  schoolLogo?: string | null;
  primaryColor?: string | null;
}) {
  return (
    <div className="flex h-16 items-center gap-3 border-b px-4">
      <span
        className="grid size-9 shrink-0 place-items-center rounded-xl text-white shadow-glow"
        style={{ backgroundColor: primaryColor ?? "#2563EB" }}
      >
        {schoolLogo ? (
          // School logos are user-uploaded (data: / blob: / Supabase Storage URLs)
          // — Next/Image needs known domains in next.config; <img> stays simpler here.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={schoolLogo} alt="School logo" className="h-full w-full rounded-xl object-cover" />
        ) : (
          <Sparkles className="size-4" />
        )}
      </span>
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.18 }}
            className="min-w-0 flex-1"
          >
            <div className="truncate text-sm font-semibold leading-tight">{schoolName}</div>
            <div className="text-[11px] text-muted-foreground">Vidiya Setu · School OS</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarItem({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const pathname = usePathname();
  const isActive = pathname === item.href || (item.href !== "/dashboard" && item.href !== "/teacher" && item.href !== "/parent" && pathname.startsWith(item.href + "/"));
  const Icon = item.icon;

  const content = (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative flex h-10 items-center gap-3 rounded-lg px-2.5 text-sm font-medium transition-colors",
        isActive
          ? "bg-primary/8 text-primary"
          : "text-foreground/70 hover:bg-secondary hover:text-foreground"
      )}
    >
      {/* active accent bar */}
      {isActive && (
        <motion.span
          layoutId="sidebar-active"
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          className="absolute -left-3 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-primary"
        />
      )}
      <Icon className={cn("size-[18px] shrink-0", isActive && "text-primary")} />
      <AnimatePresence>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -4 }}
            transition={{ duration: 0.18 }}
            className="flex-1 truncate"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
      {!collapsed && item.badge != null && (
        <Badge variant={typeof item.badge === "string" ? "warning" : "soft"} className="h-5 px-1.5 text-[10px]">
          {item.badge}
        </Badge>
      )}
      {!collapsed && item.isNew && item.badge == null && (
        <span className="rounded-full bg-violet-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          New
        </span>
      )}
      {collapsed && item.isNew && (
        <span aria-hidden className="absolute right-1 top-1 size-1.5 rounded-full bg-violet-500" />
      )}
    </Link>
  );

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent side="right" sideOffset={10}>
          {item.label}
          {item.hindiHint && <span className="ml-1.5 text-muted-foreground">· {item.hindiHint}</span>}
        </TooltipContent>
      </Tooltip>
    );
  }
  return content;
}

// Mobile: identical content but rendered inside a Vaul drawer
export function MobileSidebarContent({ role, schoolName, schoolLogo, primaryColor }: SidebarProps) {
  const { org } = useOrganisation();
  const groups = React.useMemo(() => getNavForOrg(role, org), [role, org]);
  return (
    <div className="flex h-full flex-col">
      <SchoolHeader collapsed={false} schoolName={schoolName} schoolLogo={schoolLogo} primaryColor={primaryColor} />
      <nav className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-2">
          {groups.map((g, gi) => (
            <li key={gi} className="space-y-1">
              {g.label && (
                <div className="mt-3 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {g.label}
                </div>
              )}
              <ul className="space-y-0.5">
                {g.items.map((item) => (
                  <li key={item.href}>
                    <SidebarItem item={item} collapsed={false} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-t p-3">
        <Button variant="ghost" size="sm" className="w-full justify-start text-muted-foreground">
          <LogOut className="size-4" /> Sign out
        </Button>
      </div>
    </div>
  );
}
