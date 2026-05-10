"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SUPPORTED_LOCALES, type Locale } from "@/lib/i18n/dictionary";
import { useLocale } from "@/lib/i18n/locale-context";

/**
 * Language switcher for the top bar. Shows the active locale's native
 * label + flag, opens a dropdown listing all supported locales.
 * Locales marked `ready: false` are listed but disabled with a "Coming
 * soon" hint — schools can already see what's planned.
 */
export function LanguageSwitcher({ variant = "compact" }: { variant?: "compact" | "labelled" }) {
  const { locale, setLocale } = useLocale();
  const active = SUPPORTED_LOCALES.find((l) => l.code === locale) ?? SUPPORTED_LOCALES[0]!;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn("gap-1.5", variant === "compact" && "px-2")}
          aria-label="Change language"
        >
          <Globe className="size-4" />
          <span className="font-medium">{active.nativeLabel}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuLabel className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Choose language
        </DropdownMenuLabel>
        <AnimatePresence>
          {SUPPORTED_LOCALES.map((l) => {
            const isActive = l.code === locale;
            return (
              <motion.div
                key={l.code}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.15 }}
              >
                <LocaleItem locale={l} active={isActive} onPick={() => setLocale(l.code as Locale)} />
              </motion.div>
            );
          })}
        </AnimatePresence>
        <DropdownMenuSeparator />
        <p className="px-2 py-1.5 text-[10px] text-muted-foreground">
          More languages coming as we onboard schools in those states.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function LocaleItem({
  locale,
  active,
  onPick,
}: {
  locale: (typeof SUPPORTED_LOCALES)[number];
  active: boolean;
  onPick: () => void;
}) {
  return (
    <DropdownMenuItem
      disabled={!locale.ready}
      onSelect={(e) => {
        if (!locale.ready) {
          e.preventDefault();
          return;
        }
        onPick();
      }}
      className={cn("flex items-center gap-2 text-sm", active && "bg-secondary/40")}
    >
      <span className="text-base leading-none" aria-hidden>{locale.flag}</span>
      <span className="flex-1">
        <span className="font-medium">{locale.nativeLabel}</span>
        {locale.label !== locale.nativeLabel && (
          <span className="ml-1.5 text-[11px] text-muted-foreground">({locale.label})</span>
        )}
      </span>
      {active ? (
        <Check className="size-4 text-emerald-600" />
      ) : !locale.ready ? (
        <span className="text-[9px] uppercase tracking-wider text-muted-foreground">soon</span>
      ) : null}
    </DropdownMenuItem>
  );
}
