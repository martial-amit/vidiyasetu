"use client";

import * as React from "react";
import { Check, Lock, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_LABEL, catalogFor, type CatalogEntry, type FeatureCategory } from "@/lib/org/feature-catalog";
import type { Feature } from "@/lib/feature-flags";
import type { OrganisationType } from "@/lib/org/types";
import { Heading } from "./step-organisation";
import { StepNav } from "../onboarding-flow";
import { cn } from "@/lib/utils";

interface Props {
  type: OrganisationType;
  value: Feature[];
  onValid: (features: Feature[]) => void;
  onBack: () => void;
}

const CATEGORY_ORDER: FeatureCategory[] = ["academics", "operations", "engagement", "intelligence"];

export function StepFeatures({ type, value, onValid, onBack }: Props) {
  const [selected, setSelected] = React.useState<Set<Feature>>(new Set(value));

  const catalog = React.useMemo(() => catalogFor(type), [type]);
  const grouped = React.useMemo(() => {
    const out = new Map<FeatureCategory, CatalogEntry[]>();
    for (const c of catalog) {
      const arr = out.get(c.category) ?? [];
      arr.push(c);
      out.set(c.category, arr);
    }
    return out;
  }, [catalog]);

  function toggle(f: Feature) {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(f)) next.delete(f);
      else next.add(f);
      return next;
    });
  }

  function selectAll(cat: FeatureCategory) {
    const next = new Set(selected);
    for (const c of grouped.get(cat) ?? []) {
      if (!c.core) next.add(c.feature as Feature);
    }
    setSelected(next);
  }

  function clearAll(cat: FeatureCategory) {
    const next = new Set(selected);
    for (const c of grouped.get(cat) ?? []) {
      if (!c.core) next.delete(c.feature as Feature);
    }
    setSelected(next);
  }

  return (
    <div>
      <Heading
        title="Pick your features ✨"
        subtitle="Enable only what you need now. Add or remove anytime from Settings."
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onValid(Array.from(selected));
        }}
        className="mt-8 space-y-6"
      >
        {/* Core box */}
        <div className="rounded-2xl border border-emerald-300/40 bg-emerald-50/60 p-4 dark:border-emerald-900/30 dark:bg-emerald-950/15">
          <div className="flex items-start gap-2.5">
            <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
            <div className="flex-1">
              <div className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                Core (always on)
              </div>
              <div className="mt-1 text-xs text-emerald-900/80 dark:text-emerald-200/80">
                {(grouped.get("core") ?? []).map((c) => c.label).join(" · ")}
              </div>
            </div>
            <Badge variant="success" className="rounded-full">Included</Badge>
          </div>
        </div>

        {/* Optional categories */}
        {CATEGORY_ORDER.map((cat) => {
          const items = grouped.get(cat);
          if (!items || items.length === 0) return null;
          const allOn = items.every((c) => c.core || selected.has(c.feature as Feature));
          return (
            <div key={cat} className="space-y-3">
              <div className="flex items-end justify-between">
                <div>
                  <h3 className="text-sm font-semibold tracking-tight">{CATEGORY_LABEL[cat].label}</h3>
                  <p className="text-[11px] text-muted-foreground">{CATEGORY_LABEL[cat].caption}</p>
                </div>
                <button
                  type="button"
                  onClick={() => (allOn ? clearAll(cat) : selectAll(cat))}
                  className="text-[11px] font-medium text-primary hover:underline"
                >
                  {allOn ? "Clear all" : "Select all"}
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {items.map((c) => {
                  const f = c.feature as Feature;
                  const active = selected.has(f);
                  return (
                    <button
                      key={c.feature}
                      type="button"
                      onClick={() => toggle(f)}
                      aria-pressed={active}
                      className={cn(
                        "group relative flex items-start gap-3 rounded-xl border bg-background p-3 text-left transition-all",
                        active ? "border-primary/50 bg-primary/5 shadow-soft-sm" : "border-border hover:border-foreground/20"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border",
                          active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"
                        )}
                      >
                        {active && <Check className="size-3" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold leading-tight">{c.label}</span>
                          {c.plan === "enterprise" && (
                            <Badge variant="soft" className="rounded-full text-[9px] uppercase">
                              <Sparkles className="size-2.5" /> Enterprise
                            </Badge>
                          )}
                          {c.plan === "pro" && (
                            <Badge variant="outline" className="rounded-full text-[9px] uppercase">
                              Pro
                            </Badge>
                          )}
                        </div>
                        <div className="mt-0.5 text-[11px] text-muted-foreground">{c.caption}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        <div className="rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-xs">
          <div className="flex items-start gap-2.5">
            <Lock className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <div className="font-medium text-foreground">
                {selected.size} optional feature{selected.size === 1 ? "" : "s"} enabled
              </div>
              <div className="text-muted-foreground">
                Only enabled features show up in the sidebar / dashboard. Clean, simple, no clutter.
              </div>
            </div>
          </div>
        </div>

        <StepNav primaryLabel="Continue" onBack={onBack} />
      </form>
    </div>
  );
}
