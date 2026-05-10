"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Bell, Menu, Moon, Search, Sun, LogOut, UserRound, Settings, Languages } from "lucide-react";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/components/providers/theme-provider";
import { MobileSidebarContent } from "./sidebar";
import { useCommandPalette } from "./command-palette";
import { FeedbackButton } from "@/components/admin/feedback-button";
import type { NavRole } from "./nav-config";

interface TopbarProps {
  user: {
    firstName: string;
    lastName?: string | null;
    email?: string | null;
    avatarUrl?: string | null;
    role: string;
  };
  role: NavRole;
  schoolName: string;
  schoolLogo?: string | null;
  primaryColor?: string | null;
}

export function Topbar({ user, role, schoolName, schoolLogo, primaryColor }: TopbarProps) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const { setOpen } = useCommandPalette();
  const [hasMounted, setHasMounted] = React.useState(false);

  React.useEffect(() => setHasMounted(true), []);

  const initials = `${user.firstName[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur-xl sm:px-5">
      {/* Mobile drawer trigger */}
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
            <Menu className="size-5" />
          </Button>
        </DrawerTrigger>
        <DrawerContent className="h-[88dvh]">
          <MobileSidebarContent
            role={role}
            schoolName={schoolName}
            schoolLogo={schoolLogo}
            primaryColor={primaryColor}
          />
        </DrawerContent>
      </Drawer>

      {/* Search */}
      <button
        onClick={() => setOpen(true)}
        className="group flex h-10 flex-1 items-center gap-2.5 rounded-full border bg-secondary/40 px-3.5 text-sm text-muted-foreground transition-colors hover:border-foreground/20 hover:bg-secondary md:max-w-md"
      >
        <Search className="size-4" />
        <span className="hidden sm:inline">Search students, classes, fees…</span>
        <span className="sm:hidden">Search…</span>
        <kbd className="ml-auto hidden h-5 select-none items-center gap-0.5 rounded border bg-background px-1.5 text-[10px] font-medium text-muted-foreground sm:inline-flex">
          {hasMounted && navigator.platform.includes("Mac") ? "⌘" : "Ctrl"} K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1">
        {/* Feedback */}
        <FeedbackButton className="hidden md:inline-flex" />

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle theme"
          onClick={toggleTheme}
          className="hidden sm:inline-flex"
        >
          <motion.span
            key={resolvedTheme}
            initial={{ y: -8, opacity: 0, rotate: -30 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            exit={{ y: 8, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="grid place-items-center"
          >
            {resolvedTheme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </motion.span>
        </Button>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
              <Bell className="size-4" />
              <span className="absolute right-1.5 top-1.5 inline-flex size-2 rounded-full bg-rose-500 ring-2 ring-background" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-80" align="end">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Notifications</span>
              <Badge variant="warning" className="rounded-full">3 new</Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {[
              { t: "Fees pending", b: "12 students ki Jan fees due hai", time: "2h" },
              { t: "Attendance dip", b: "Class 10-A — present 87% (kal 95%)", time: "5h" },
              { t: "PTM tomorrow", b: "Reminder bheja 142 parents ko", time: "1d" },
            ].map((n, i) => (
              <DropdownMenuItem key={i} className="flex flex-col items-start gap-0.5 py-3">
                <div className="flex w-full items-center justify-between">
                  <span className="text-sm font-medium">{n.t}</span>
                  <span className="text-[10px] text-muted-foreground">{n.time}</span>
                </div>
                <span className="text-xs text-muted-foreground">{n.b}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              aria-label="User menu"
              className="ml-1 inline-flex items-center gap-2 rounded-full border bg-background pr-2.5 transition-colors hover:bg-secondary"
            >
              <Avatar className="size-8">
                {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
                <AvatarFallback className="text-xs">{initials || "U"}</AvatarFallback>
              </Avatar>
              <span className="hidden text-left sm:block">
                <span className="block max-w-[10rem] truncate text-xs font-semibold leading-tight">
                  {user.firstName} {user.lastName}
                </span>
                <span className="block text-[10px] text-muted-foreground">{prettifyRole(user.role)}</span>
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="text-sm font-medium">{user.firstName} {user.lastName}</div>
              <div className="truncate text-xs text-muted-foreground">{user.email}</div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem><UserRound className="size-4" /> Profile</DropdownMenuItem>
            <DropdownMenuItem><Settings className="size-4" /> Settings</DropdownMenuItem>
            <DropdownMenuItem><Languages className="size-4" /> Language · हिं/EN</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-rose-600 focus:text-rose-600">
              <LogOut className="size-4" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

function prettifyRole(r: string) {
  return r
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (s) => s.toUpperCase());
}
