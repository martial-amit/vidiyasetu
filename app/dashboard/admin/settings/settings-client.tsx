"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Building2,
  CalendarRange,
  Check,
  CreditCard,
  DatabaseBackup,
  Download,
  GraduationCap,
  Languages,
  MapPin,
  Phone,
  Plus,
  Puzzle,
  ShieldAlert,
  Sparkles,
  Star,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/app/dashboard/admin/students/switch";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { AvatarUpload } from "@/components/admin/avatar-upload";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toast";
import { useLanguage } from "@/components/providers/language-provider";
import { LANG_LABEL, type Lang } from "@/lib/i18n";
import { useOrganisation } from "@/components/providers/organisation-provider";
import { CATEGORY_LABEL, catalogFor, type FeatureCategory } from "@/lib/org/feature-catalog";
import type { Feature } from "@/lib/feature-flags";
import type { OrganisationType } from "@/lib/org/types";
import { useRouter } from "next/navigation";

type SectionId =
  | "organisation"
  | "campuses"
  | "features"
  | "academic"
  | "users"
  | "notifications"
  | "language"
  | "subscription"
  | "data"
  | "danger";

export function SettingsClient() {
  const { t } = useLanguage();
  const { org, terms } = useOrganisation();
  const [section, setSection] = React.useState<SectionId>("organisation");

  const orgIcon = org.type === "COLLEGE" ? GraduationCap : Building2;

  const sections: { id: SectionId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "organisation", label: t("Organisation", "Organisation"), icon: orgIcon },
    { id: "campuses", label: terms.campus.plural, icon: MapPin },
    { id: "features", label: t("Features", "Features"), icon: Puzzle },
    { id: "academic", label: terms.academicYear.singular, icon: CalendarRange },
    { id: "users", label: t("Users", "Users"), icon: Users },
    { id: "notifications", label: t("Notifications", "Notifications"), icon: Bell },
    { id: "language", label: t("Language", "Language"), icon: Languages },
    { id: "subscription", label: t("Subscription", "Subscription"), icon: CreditCard },
    { id: "data", label: t("Data export", "Data export"), icon: DatabaseBackup },
    { id: "danger", label: t("Danger zone", "Danger zone"), icon: ShieldAlert },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Settings", "Settings")}
        subtitle={t(
          "School profile, users, notifications, subscription — all in one place.",
          "School profile, users, notifications, subscription — sab kuch yahan."
        )}
      />

      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        {/* Sidebar */}
        <nav className="space-y-1 rounded-2xl border bg-card p-2 shadow-soft-sm">
          {sections.map((s) => {
            const Icon = s.icon;
            const active = s.id === section;
            const danger = s.id === "danger";
            return (
              <button
                key={s.id}
                onClick={() => setSection(s.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? danger
                      ? "bg-rose-500/10 text-rose-600"
                      : "bg-primary/8 text-primary"
                    : "text-foreground/70 hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon className="size-4" />
                <span className="flex-1 text-left">{s.label}</span>
                {active && (
                  <motion.span
                    layoutId="settings-active"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className={cn("h-5 w-0.5 rounded-r", danger ? "bg-rose-500" : "bg-primary")}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Content */}
        <div className="space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={section}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              {section === "organisation" && <OrganisationSection />}
              {section === "campuses" && <CampusesSection />}
              {section === "features" && <FeaturesSection />}
              {section === "academic" && <AcademicSection />}
              {section === "users" && <UsersSection />}
              {section === "notifications" && <NotificationsSection />}
              {section === "language" && <LanguageSection />}
              {section === "subscription" && <SubscriptionSection />}
              {section === "data" && <DataSection />}
              {section === "danger" && <DangerSection />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// ----- Campuses ----------------------------------------------------------

function CampusesSection() {
  const router = useRouter();
  const { t } = useLanguage();
  const { org, campus, terms, setCampus } = useOrganisation();
  const [adding, setAdding] = React.useState(false);
  const [draft, setDraft] = React.useState({ name: "", city: "", address: "", phone: "" });
  const [busy, setBusy] = React.useState(false);

  async function call(payload: object) {
    setBusy(true);
    try {
      const res = await fetch("/api/org/campuses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed");
      router.refresh();
    } catch {
      toast.error(t("Could not save — try again", "Save nahi hua — try again"));
    } finally {
      setBusy(false);
    }
  }

  function makePrimary(id: string) {
    call({ action: "primary", id });
    toast.success(t("Primary campus updated", "Primary campus update ho gaya"));
  }

  function remove(id: string) {
    if (org.campuses.length <= 1) {
      toast.error(t("At least one campus is required", "Kam se kam ek campus zaroori hai"));
      return;
    }
    call({ action: "remove", id });
    toast.success(t("Campus removed", "Campus hata diya"));
  }

  async function addCampus() {
    if (!draft.name.trim() || !draft.city.trim()) {
      toast.error(t("Campus name and city required", "Campus name aur city zaroori hai"));
      return;
    }
    await call({
      action: "add",
      name: draft.name.trim(),
      city: draft.city.trim(),
      address: draft.address.trim() || undefined,
      phone: draft.phone.trim() || null,
    });
    setDraft({ name: "", city: "", address: "", phone: "" });
    setAdding(false);
    toast.success(t("Campus added", "Campus add ho gaya"));
  }

  const campuses = org.campuses;

  return (
    <Section
      title={terms.campus.plural}
      description={t(
        "Multiple campuses? Add them here and switch from the topbar.",
        "Multiple campuses hain? Yahan add karein aur topbar se switch karein."
      )}
    >
      <ul className="space-y-2">
        {campuses.map((c) => (
          <li
            key={c.id}
            className={cn(
              "flex flex-col gap-2 rounded-xl border bg-background p-4 sm:flex-row sm:items-center sm:justify-between",
              c.id === campus.id && "border-primary/40 ring-1 ring-primary/20"
            )}
          >
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-lg",
                  c.isPrimary ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground/70"
                )}
              >
                <MapPin className="size-4" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">{c.name}</span>
                  {c.isPrimary && <Badge variant="success" className="rounded-full text-[10px]">Primary</Badge>}
                  {c.id === campus.id && <Badge variant="soft" className="rounded-full text-[10px]">Active</Badge>}
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  {c.city}
                  {c.address && <span> · {c.address}</span>}
                  {c.phone && <span> · {c.phone}</span>}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {c.id !== campus.id && (
                <Button variant="outline" size="sm" onClick={() => setCampus(c.id)}>
                  {t("Switch to", "Switch")}
                </Button>
              )}
              {!c.isPrimary && (
                <Button variant="ghost" size="sm" onClick={() => makePrimary(c.id)} title="Mark as primary">
                  <Star className="size-3.5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => remove(c.id)}
                disabled={campuses.length <= 1}
                className="text-rose-600 hover:text-rose-700"
                title="Remove campus"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {!adding ? (
        <Button variant="outline" size="sm" className="mt-4" onClick={() => setAdding(true)}>
          <Plus className="size-3.5" /> {t("Add campus", "Add campus")}
        </Button>
      ) : (
        <div className="mt-4 space-y-3 rounded-xl border bg-card p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <ControlledField
              label={t("Name", "Name")}
              value={draft.name}
              onChange={(v) => setDraft((d) => ({ ...d, name: v }))}
              placeholder="Main Campus"
            />
            <ControlledField
              label={t("City", "City")}
              value={draft.city}
              onChange={(v) => setDraft((d) => ({ ...d, city: v }))}
              placeholder="Pune"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <ControlledField
              label={t("Address", "Address")}
              value={draft.address}
              onChange={(v) => setDraft((d) => ({ ...d, address: v }))}
            />
            <ControlledField
              label={t("Phone", "Phone")}
              value={draft.phone}
              onChange={(v) => setDraft((d) => ({ ...d, phone: v }))}
            />
          </div>
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="ghost" size="sm" onClick={() => setAdding(false)} disabled={busy}>
              {t("Cancel", "Cancel")}
            </Button>
            <Button variant="glow" size="sm" onClick={addCampus} disabled={busy}>
              <Plus className="size-3.5" /> {t("Add", "Add")}
            </Button>
          </div>
        </div>
      )}
    </Section>
  );
}

function ControlledField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</label>
      <Input className="mt-1.5" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

// ----- Features (per-org) -----------------------------------------------

function FeaturesSection() {
  const router = useRouter();
  const { t } = useLanguage();
  const { org } = useOrganisation();
  const [enabled, setEnabled] = React.useState<Set<Feature>>(new Set(org.features));
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setEnabled(new Set(org.features));
  }, [org.features]);

  const dirty = React.useMemo(() => {
    const a = Array.from(enabled).sort().join(",");
    const b = [...org.features].sort().join(",");
    return a !== b;
  }, [enabled, org.features]);

  const catalog = React.useMemo(() => catalogFor(org.type), [org.type]);
  const grouped = React.useMemo(() => {
    const out = new Map<FeatureCategory, typeof catalog>();
    for (const c of catalog) {
      const arr = out.get(c.category) ?? [];
      arr.push(c);
      out.set(c.category, arr);
    }
    return out;
  }, [catalog]);

  function toggle(f: Feature) {
    setEnabled((s) => {
      const next = new Set(s);
      if (next.has(f)) next.delete(f);
      else next.add(f);
      return next;
    });
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/org/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ features: Array.from(enabled) }),
      });
      if (!res.ok) throw new Error();
      toast.success(t("Features saved · sidebar will refresh", "Features save ho gaye · sidebar refresh hoga"));
      router.refresh();
    } catch {
      toast.error(t("Could not save — try again", "Save nahi hua — try again"));
    } finally {
      setSaving(false);
    }
  }

  const optionalCategories: FeatureCategory[] = ["academics", "operations", "engagement", "intelligence"];

  return (
    <Section
      title={t("Features", "Features")}
      description={t(
        "Customise what this organisation gets — only enabled features appear in the sidebar and dashboards.",
        "Yeh organisation ko kya milega — sirf enabled features sidebar aur dashboards me dikhayenge."
      )}
    >
      {/* Core */}
      <div className="rounded-2xl border border-emerald-300/40 bg-emerald-50/60 p-4 dark:border-emerald-900/30 dark:bg-emerald-950/15">
        <div className="flex items-start gap-2.5">
          <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
          <div className="flex-1">
            <div className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
              {t("Core (always on)", "Core (always on)")}
            </div>
            <div className="mt-1 text-xs text-emerald-900/80 dark:text-emerald-200/80">
              {(grouped.get("core") ?? []).map((c) => c.label).join(" · ")}
            </div>
          </div>
        </div>
      </div>

      {/* Optional grouped */}
      <div className="mt-5 space-y-5">
        {optionalCategories.map((cat) => {
          const items = grouped.get(cat);
          if (!items || items.length === 0) return null;
          return (
            <div key={cat} className="space-y-2">
              <div>
                <h3 className="text-sm font-semibold tracking-tight">{CATEGORY_LABEL[cat].label}</h3>
                <p className="text-[11px] text-muted-foreground">{CATEGORY_LABEL[cat].caption}</p>
              </div>
              <ul className="space-y-2">
                {items.map((c) => {
                  const f = c.feature as Feature;
                  const on = enabled.has(f);
                  return (
                    <li key={c.feature} className="flex items-center justify-between rounded-xl border bg-background p-3.5">
                      <div className="min-w-0 flex-1 pr-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium">{c.label}</span>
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
                        <div className="text-[11px] text-muted-foreground">{c.caption}</div>
                      </div>
                      <Switch checked={on} onCheckedChange={() => toggle(f)} aria-label={c.label} />
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-xs">
        <div className="flex items-start gap-2.5">
          <Puzzle className="mt-0.5 size-4 shrink-0 text-primary" />
          <div>
            <div className="font-medium text-foreground">
              {Array.from(enabled).length} {t("optional features enabled", "optional features enabled")}
            </div>
            <div className="text-muted-foreground">
              {dirty
                ? t("Unsaved changes — click Save to apply.", "Unsaved changes — Save click karein.")
                : t("All changes saved.", "Saare changes save ho gaye.")}
            </div>
          </div>
        </div>
        <Button variant="glow" size="sm" onClick={save} disabled={!dirty || saving}>
          {saving ? t("Saving…", "Saving…") : t("Save changes", "Save changes")}
        </Button>
      </div>
    </Section>
  );
}

// ----- Language ----------------------------------------------------------

function LanguageSection() {
  const { lang, setLang, t } = useLanguage();
  const options: { value: Lang; title: string; caption: string; sample: string }[] = [
    {
      value: "en",
      title: "English",
      caption: t(
        "Clean, formal English — recommended for most schools.",
        "Clean, formal English — most schools ke liye recommended."
      ),
      sample: "Mark today's attendance · Collect fees · Send notice to parents",
    },
    {
      value: "hi-en",
      title: "Hinglish",
      caption: t(
        "Friendly Hindi + English mix — feels like WhatsApp.",
        "Friendly Hindi + English mix — WhatsApp jaisa lagta hai."
      ),
      sample: "Aaj ki haazri lagao · Fees collect karein · Parents ko notice bhejein",
    },
  ];

  return (
    <Section
      title={t("Language", "Language")}
      description={t(
        "Choose how Vidiya Setu talks to you. Default is English; switch to Hinglish for a more familiar tone.",
        "Vidiya Setu aapse kaise baat kare — choose karein. Default English hai; familiar feel ke liye Hinglish select karein."
      )}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((opt) => {
          const active = opt.value === lang;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                setLang(opt.value);
                toast.success(
                  opt.value === "en"
                    ? "Language set to English"
                    : "Language Hinglish kar di"
                );
              }}
              aria-pressed={active}
              className={cn(
                "group relative flex flex-col gap-2 rounded-2xl border bg-background p-4 text-left transition-all",
                active
                  ? "border-primary/60 ring-2 ring-primary/30 shadow-soft-sm"
                  : "hover:border-foreground/20 hover:shadow-soft-sm"
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Languages className={cn("size-4", active ? "text-primary" : "text-muted-foreground")} />
                  <span className="text-sm font-semibold">{opt.title}</span>
                  {opt.value === "en" && (
                    <Badge variant="soft" className="rounded-full text-[10px]">
                      {t("Default", "Default")}
                    </Badge>
                  )}
                </div>
                {active && (
                  <span className="grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3" />
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">{opt.caption}</p>
              <div className="mt-1 rounded-lg bg-secondary/60 px-2.5 py-1.5 text-[11px] italic text-foreground/70">
                {opt.sample}
              </div>
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-[11px] text-muted-foreground">
        {t(
          `Current: ${LANG_LABEL[lang].english}. The change applies immediately across the dashboard.`,
          `Abhi: ${LANG_LABEL[lang].english}. Change turant pure dashboard pe apply ho jayega.`
        )}
      </p>
    </Section>
  );
}

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-6 shadow-soft-sm">
      <div className="mb-5">
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

// ----- Organisation profile ---------------------------------------------

function OrganisationSection() {
  const { t } = useLanguage();
  const { org, campus } = useOrganisation();
  const [logo, setLogo] = React.useState<string | undefined>(org.logoUrl ?? undefined);
  const [color, setColor] = React.useState(org.primaryColor);
  const [type, setType] = React.useState<OrganisationType>(org.type);
  const [saving, setSaving] = React.useState(false);

  function save() {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success(t("Organisation profile saved", "Organisation profile save ho gaya"));
    }, 700);
  }

  const initials = org.name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 3)
    .join("")
    .toUpperCase();

  return (
    <Section
      title={t("Organisation", "Organisation")}
      description={t(
        "Type, name, address, branding — what your organisation looks like across receipts, reports, and the parent app.",
        "Type, name, address, branding — receipts, reports, aur parent app me yahi dikhayega."
      )}
    >
      <div className="space-y-5">
        {/* Type chooser */}
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t("Organisation type", "Organisation type")}
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:max-w-md">
            {(["SCHOOL", "COLLEGE"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setType(v)}
                aria-pressed={type === v}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors",
                  type === v ? "border-primary/50 bg-primary/5 text-foreground" : "border-border hover:border-foreground/20"
                )}
              >
                {v === "COLLEGE" ? <GraduationCap className="size-4" /> : <Building2 className="size-4" />}
                {v === "COLLEGE" ? "College" : "School"}
              </button>
            ))}
          </div>
          {org.isDemo && (
            <Badge variant="soft" className="mt-3 rounded-full text-[10px] uppercase">
              <Sparkles className="size-3" /> Demo organisation
            </Badge>
          )}
        </div>

        <AvatarUpload
          value={logo}
          onChange={setLogo}
          initials={initials || (type === "COLLEGE" ? "C" : "S")}
          primaryColor={color}
          hint={t("Square recommended · max 2MB", "Square recommended · max 2MB")}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={type === "COLLEGE" ? t("College name", "College name") : t("School name", "School name")} defaultValue={org.name} />
          <Field
            label={type === "COLLEGE" ? t("Stream", "Stream") : t("Affiliation", "Affiliation")}
            defaultValue={type === "COLLEGE" ? (org.stream ?? "MIXED") : (org.board ?? "CBSE")}
          />
          <Field label={t("Phone", "Phone")} defaultValue={campus.phone ?? ""} />
          <Field label={t("Email", "Email")} defaultValue="info@org.example" />
        </div>
        <Field label={t("Address", "Address")} defaultValue={campus.address ?? ""} />

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">{t("Primary color", "Primary color")}</label>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            {["#2563EB", "#10B981", "#8B5CF6", "#F59E0B", "#EF4444", "#06B6D4", "#0F172A"].map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                aria-label={c}
                className={cn(
                  "size-9 rounded-full ring-offset-background transition-all",
                  color.toLowerCase() === c.toLowerCase()
                    ? "ring-2 ring-foreground/80 ring-offset-2 scale-110"
                    : "ring-1 ring-border hover:scale-105"
                )}
                style={{ backgroundColor: c }}
              />
            ))}
            <label className="ml-2 inline-flex items-center gap-2 rounded-full border bg-background px-3 py-2 text-sm font-medium">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value.toUpperCase())}
                className="h-5 w-5 cursor-pointer rounded-full border-0 bg-transparent p-0"
              />
              <span className="font-mono text-xs tabular-nums">{color.toUpperCase()}</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <Button variant="glow" onClick={save} disabled={saving}>
            {saving ? t("Saving...", "Saving...") : t("Save changes", "Save changes")}
          </Button>
        </div>
      </div>
    </Section>
  );
}

function Field({ label, defaultValue }: { label: string; defaultValue?: string }) {
  return (
    <div>
      <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</label>
      <Input className="mt-1.5" defaultValue={defaultValue} />
    </div>
  );
}

// ----- Academic year -----------------------------------------------------

function AcademicSection() {
  const { t } = useLanguage();
  const years = [
    { name: "2025-26", active: true, classes: 5, students: 30 },
    { name: "2024-25", active: false, classes: 5, students: 28 },
  ];
  return (
    <Section
      title={t("Academic years", "Academic years")}
      description={t(
        "New students and exams are linked to whichever year is active.",
        "Active year ke saath naye students/exams jud-te hain."
      )}
    >
      <ul className="space-y-2">
        {years.map((y) => (
          <li key={y.name} className="flex items-center justify-between rounded-xl border bg-background p-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">{y.name}</span>
                {y.active && <Badge variant="success" className="rounded-full text-[10px]">{t("Active", "Active")}</Badge>}
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                {y.classes} {t("classes", "classes")} · {y.students} {t("students", "students")}
              </div>
            </div>
            {!y.active && <Button variant="outline" size="sm">{t("Make active", "Make active")}</Button>}
          </li>
        ))}
      </ul>
      <Button variant="outline" size="sm" className="mt-4">
        <Plus className="size-3.5" /> {t("Start new academic year", "Naya academic year start karein")}
      </Button>
    </Section>
  );
}

// ----- Users -------------------------------------------------------------

function UsersSection() {
  const { t } = useLanguage();
  const users = [
    { name: "Harpreet Singh", role: "Admin", phone: "+91 98765 43200" },
    { name: "Sunita Sharma", role: "Teacher", phone: "+91 98765 00001" },
    { name: "Anjali Kapoor", role: "Teacher", phone: "+91 98765 00003" },
  ];
  return (
    <Section
      title={t("Users", "Users")}
      description={t(
        "Invite admins and teachers via phone OTP.",
        "Admins aur teachers ko phone OTP ke through invite karein."
      )}
    >
      <ul className="divide-y rounded-xl border">
        {users.map((u) => (
          <li key={u.name} className="flex items-center gap-3 px-4 py-3">
            <Avatar className="size-9 border">
              <AvatarFallback className="text-xs">{u.name[0]}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{u.name}</div>
              <div className="text-xs text-muted-foreground">
                <Phone className="-mt-0.5 mr-1 inline size-3" />
                <span className="tabular-nums">{u.phone}</span>
              </div>
            </div>
            <Badge variant={u.role === "Admin" ? "default" : "soft"} className="rounded-full text-[10px] uppercase">{u.role}</Badge>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Input placeholder="98XXXXXXXX" className="max-w-xs tabular-nums" />
        <select className="h-10 rounded-md border bg-background px-3 text-sm">
          <option>{t("Teacher", "Teacher")}</option>
          <option>{t("Admin", "Admin")}</option>
        </select>
        <Button variant="glow" size="sm">
          <UserPlus className="size-3.5" /> {t("Invite via OTP", "Invite via OTP")}
        </Button>
      </div>
    </Section>
  );
}

// ----- Notifications ----------------------------------------------------

function NotificationsSection() {
  const { t } = useLanguage();
  const [opts, setOpts] = React.useState({
    email: true,
    whatsapp: true,
    push: false,
  });
  return (
    <Section
      title={t("Notification preferences", "Notification preferences")}
      description={t(
        "For your own notifications — separate WhatsApp triggers live on the Communications page.",
        "Aapke own notifications ke liye — alag se WhatsApp triggers Communications page me hain."
      )}
    >
      <ul className="space-y-2.5">
        {[
          { key: "email", label: t("Email digest", "Email digest"), caption: t("Daily summary, 8am", "Daily summary, 8am") },
          { key: "whatsapp", label: t("WhatsApp critical alerts", "WhatsApp critical alerts"), caption: t("Defaulters, low attendance", "Defaulters, low attendance") },
          { key: "push", label: t("Browser push", "Browser push"), caption: t("Real-time on this device", "Real-time on this device") },
        ].map((o) => (
          <li key={o.key} className="flex items-center justify-between rounded-xl border bg-background p-3.5">
            <div>
              <div className="text-sm font-medium">{o.label}</div>
              <div className="text-[11px] text-muted-foreground">{o.caption}</div>
            </div>
            <Switch
              checked={opts[o.key as keyof typeof opts]}
              onCheckedChange={(v) => setOpts({ ...opts, [o.key]: v })}
              aria-label={o.label}
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}

// ----- Subscription -----------------------------------------------------

function SubscriptionSection() {
  const { t } = useLanguage();
  return (
    <Section
      title={t("Subscription & billing", "Subscription & billing")}
      description={t(
        "Pro plan · trial active · auto-renew is off until you activate.",
        "Pro plan · trial active · auto-renew off until activated."
      )}
    >
      <div className="rounded-2xl border bg-gradient-to-br from-primary/[0.06] to-card p-5">
        <div className="flex items-center justify-between">
          <div>
            <Badge variant="warning" className="rounded-full">{t("Trial", "Trial")}</Badge>
            <div className="mt-2 text-2xl font-semibold">{t("Pro · ₹25 / student / month", "Pro · ₹25 / student / month")}</div>
            <p className="mt-0.5 text-xs text-muted-foreground">{t("30 students × ₹25 = ₹750/month after trial", "30 students × ₹25 = ₹750/month trial ke baad")}</p>
          </div>
          <Button variant="glow">
            <CreditCard className="size-4" /> {t("Activate", "Activate")}
          </Button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
          {[
            { label: t("Trial ends", "Trial ends"), value: t("60 days", "60 days") },
            { label: t("Next bill", "Next bill"), value: "—" },
            { label: t("Students", "Students"), value: "30" },
            { label: t("Receipts auto-GST", "Receipts auto-GST"), value: t("On", "On") },
          ].map((m) => (
            <div key={m.label} className="rounded-lg bg-background/70 px-3 py-2 ring-1 ring-border">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{m.label}</div>
              <div className="mt-0.5 font-semibold">{m.value}</div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

// ----- Data export ------------------------------------------------------

function DataSection() {
  const { t } = useLanguage();
  return (
    <Section
      title={t("Data export", "Data export")}
      description={t(
        "Download your school data — students, attendance, fees, results — anytime.",
        "Aapka school data — students, attendance, fees, results — sab download karein."
      )}
    >
      <ul className="space-y-2">
        {[
          { label: t("Students (Excel)", "Students (Excel)"), caption: t("30 students · admission no, parents, contact", "30 students · admission no, parents, contact") },
          { label: t("Attendance log (CSV)", "Attendance log (CSV)"), caption: t("Per student per day, last 12 months", "Per student per day, last 12 months") },
          { label: t("Fees ledger (Excel)", "Fees ledger (Excel)"), caption: t("Payments + pending + receipts", "Payments + pending + receipts") },
          { label: t("Full backup (ZIP)", "Full backup (ZIP)"), caption: t("All data + photos · ~50 MB", "Sab data + photos · ~50 MB") },
        ].map((d) => (
          <li key={d.label} className="flex items-center justify-between rounded-xl border bg-background p-3.5">
            <div>
              <div className="text-sm font-medium">{d.label}</div>
              <div className="text-[11px] text-muted-foreground">{d.caption}</div>
            </div>
            <Button variant="outline" size="sm">
              <Download className="size-3.5" /> {t("Download", "Download")}
            </Button>
          </li>
        ))}
      </ul>
    </Section>
  );
}

// ----- Danger zone ------------------------------------------------------

function DangerSection() {
  const { t } = useLanguage();
  const [pending, setPending] = React.useState(false);
  return (
    <Section
      title={t("Danger zone", "Danger zone")}
      description={t("Irreversible actions. Please double-confirm.", "Irreversible actions. Double-confirm karein.")}
    >
      <div className="rounded-xl border border-rose-300/50 bg-rose-50/40 p-4 dark:border-rose-900/30 dark:bg-rose-950/15">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-rose-600" />
          <div className="flex-1">
            <div className="text-sm font-semibold text-rose-900 dark:text-rose-200">{t("Delete school", "Delete school")}</div>
            <p className="mt-1 text-xs text-rose-900/85 dark:text-rose-200/80">
              {t(
                "All data — students, fees, attendance, receipts — will be permanently deleted. Take a backup first.",
                "Saara data permanently delete ho jayega — students, fees, attendance, receipts. Backup le lijiye pehle."
              )}
            </p>
          </div>
          <Button variant="destructive" onClick={() => setPending(true)}>{t("Delete school", "Delete school")}</Button>
        </div>
      </div>

      <ConfirmDialog
        open={pending}
        onOpenChange={setPending}
        title={t("Delete this school?", "Delete this school?")}
        description={t(
          "This action is permanent. All your data will be hard-deleted in 7 days.",
          "Yeh action permanent hai. Aapka saara data 7 days me hard-delete ho jayega."
        )}
        confirmLabel={t("Yes, delete everything", "Yes, delete everything")}
        destructive
        onConfirm={() => {
          setPending(false);
          toast.error(t("Demo mode — actual deletion disabled.", "Demo mode — actual deletion disabled."));
        }}
      />
    </Section>
  );
}
