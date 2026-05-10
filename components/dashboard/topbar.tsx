"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Bell, Menu, Moon, Search, Sun, LogOut, UserRound, Settings, Languages, MapPin, Sparkles } from "lucide-react";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/components/providers/theme-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { useOrganisation } from "@/components/providers/organisation-provider";
import { LANG_LABEL, type Lang } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { LiteModeToggle } from "@/components/shared/lite-mode-toggle";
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
  const { lang, setLang, t } = useLanguage();
  const { org, campus, setCampus } = useOrganisation();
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
        <span className="hidden sm:inline">{t("Search students, classes, fees…", "Students, classes, fees — search karein…")}</span>
        <span className="sm:hidden">{t("Search…", "Search…")}</span>
        <kbd className="ml-auto hidden h-5 select-none items-center gap-0.5 rounded border bg-background px-1.5 text-[10px] font-medium text-muted-foreground sm:inline-flex">
          {hasMounted && navigator.platform.includes("Mac") ? "⌘" : "Ctrl"} K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1">
        {/* Feedback */}
        <FeedbackButton className="hidden md:inline-flex" />

        {/* Language switcher (component-level i18n: en / hi / pa) */}
        <LanguageSwitcher variant="compact" />

        {/* Lite mode toggle — auto + manual override */}
        <LiteModeToggle />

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
              <span>{t("Notifications", "Notifications")}</span>
              <Badge variant="warning" className="rounded-full">{t("3 new", "3 new")}</Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {[
              {
                t: t("Fees pending", "Fees pending"),
                b: t("12 students have January fees due", "12 students ki Jan fees due hai"),
                time: "2h",
              },
              {
                t: t("Attendance dip", "Attendance dip"),
                b: t("Class 10-A — 87% present today (95% yesterday)", "Class 10-A — present 87% (kal 95%)"),
                time: "5h",
              },
              {
                t: t("PTM tomorrow", "PTM tomorrow"),
                b: t("Reminder sent to 142 parents", "Reminder bheja 142 parents ko"),
                time: "1d",
              },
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
            <DropdownMenuItem><UserRound className="size-4" /> {t("Profile", "Profile")}</DropdownMenuItem>
            <DropdownMenuItem><Settings className="size-4" /> {t("Settings", "Settings")}</DropdownMenuItem>

            {org.campuses.length > 1 && (
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <MapPin className="size-4" />
                  <span>{t("Campus", "Campus")}</span>
                  <span className="ml-auto pl-3 text-xs text-muted-foreground">{campus.name}</span>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-56">
                  <DropdownMenuRadioGroup value={campus.id} onValueChange={(v) => setCampus(v)}>
                    {org.campuses.map((c) => (
                      <DropdownMenuRadioItem key={c.id} value={c.id}>
                        <div className="flex flex-col">
                          <span className="text-sm">{c.name}</span>
                          <span className="text-[11px] text-muted-foreground">
                            {c.city}{c.isPrimary ? " · Primary" : ""}
                          </span>
                        </div>
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            )}

            {org.isDemo && (
              <DropdownMenuItem className="text-violet-600 focus:text-violet-600">
                <Sparkles className="size-4" /> {t("Demo organisation", "Demo organisation")}
              </DropdownMenuItem>
            )}

            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Languages className="size-4" />
                <span>{t("Language", "Language")}</span>
                <span className="ml-auto pl-3 text-xs text-muted-foreground">
                  {LANG_LABEL[lang].native}
                </span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-56">
                <DropdownMenuRadioGroup value={lang} onValueChange={(v) => setLang(v as Lang)}>
                  <DropdownMenuRadioItem value="en">
                    <div className="flex flex-col">
                      <span className="text-sm">English</span>
                      <span className="text-[11px] text-muted-foreground">Default</span>
                    </div>
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="hi-en">
                    <div className="flex flex-col">
                      <span className="text-sm">Hinglish</span>
                      <span className="text-[11px] text-muted-foreground">Hindi + English mix</span>
                    </div>
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-rose-600 focus:text-rose-600">
              <LogOut className="size-4" /> {t("Sign out", "Sign out")}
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
