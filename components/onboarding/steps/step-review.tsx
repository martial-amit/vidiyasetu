"use client";

import { motion } from "framer-motion";
import { Building2, GraduationCap, Mail, MapPin, Palette, Phone, Pencil, User, Sparkles, Check } from "lucide-react";
import { Heading } from "./step-organisation";
import { StepNav, type OnboardingState } from "../onboarding-flow";
import { Badge } from "@/components/ui/badge";
import { FEATURE_CATALOG } from "@/lib/org/feature-catalog";
import type { Feature } from "@/lib/feature-flags";

interface Props {
  state: OnboardingState;
  onBack: () => void;
  onSubmit: () => void;
  submitting: boolean;
}

const BOARD_LABELS: Record<string, string> = {
  CBSE: "CBSE",
  ICSE: "ICSE",
  STATE: "State Board",
  IB: "IB",
  CAMBRIDGE: "Cambridge",
  NIOS: "NIOS",
  OTHER: "Other",
};

const STREAM_LABELS: Record<string, string> = {
  ARTS: "Arts",
  SCIENCE: "Science",
  COMMERCE: "Commerce",
  ENGINEERING: "Engineering",
  MEDICAL: "Medical",
  MIXED: "Mixed",
  OTHER: "Other",
};

export function StepReview({ state, onBack, onSubmit, submitting }: Props) {
  const { org, contact, branding, features } = state;
  const isCollege = org.type === "COLLEGE";
  const primaryCampus = org.campuses.find((c) => c.isPrimary) ?? org.campuses[0]!;
  const enabledLabels = featureLabels(features);

  return (
    <div>
      <Heading
        title="Almost done! ✨"
        subtitle="Quick review — then we'll create your organisation."
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="mt-8 space-y-3"
      >
        <ReviewCard
          icon={
            branding.logoDataUrl ? (
              // User-uploaded data URL — Next/Image needs a known domain.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={branding.logoDataUrl} alt="School logo" className="size-10 rounded-lg object-cover" />
            ) : (
              <span
                className="grid size-10 place-items-center rounded-lg text-white"
                style={{ backgroundColor: branding.primaryColor }}
              >
                {isCollege ? <GraduationCap className="size-5" /> : <Building2 className="size-5" />}
              </span>
            )
          }
          title={org.name || (isCollege ? "Your college" : "Your school")}
          subtitle={isCollege ? "College" : "School"}
          rows={[
            { label: "Type", value: isCollege ? "College" : "School" },
            isCollege
              ? { label: "Stream", value: STREAM_LABELS[org.stream ?? "OTHER"] }
              : { label: "Board", value: BOARD_LABELS[org.board ?? "OTHER"] },
            { label: "Primary city", value: primaryCampus.city, icon: <MapPin className="size-3.5" /> },
            { label: "Campuses", value: `${org.campuses.length} total` },
          ]}
          delay={0}
        />

        {/* Campuses list */}
        {org.campuses.length > 0 && (
          <div className="rounded-xl border bg-card p-4 shadow-soft-sm">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Campuses</h3>
              <span className="text-xs text-muted-foreground">{org.campuses.length}</span>
            </div>
            <ul className="space-y-1.5">
              {org.campuses.map((c, i) => (
                <li key={i} className="flex items-center justify-between rounded-lg bg-background px-3 py-2 text-sm">
                  <span className="flex items-center gap-2">
                    <MapPin className="size-3.5 text-muted-foreground" />
                    <span className="font-medium">{c.name}</span>
                    <span className="text-muted-foreground">· {c.city}</span>
                  </span>
                  {c.isPrimary && <Badge variant="success" className="rounded-full text-[10px]">Primary</Badge>}
                </li>
              ))}
            </ul>
          </div>
        )}

        <ReviewCard
          icon={
            <span className="grid size-10 place-items-center rounded-lg bg-secondary">
              <User className="size-5" />
            </span>
          }
          title={contact.principalName}
          subtitle="Primary admin"
          rows={[
            { label: "Email", value: contact.email, icon: <Mail className="size-3.5" /> },
            { label: "Phone", value: `+91 ${contact.phone.slice(0, 5)} ${contact.phone.slice(5)}`, icon: <Phone className="size-3.5" /> },
            { label: "Address", value: contact.address, icon: <MapPin className="size-3.5" /> },
          ]}
          delay={0.08}
        />

        <ReviewCard
          icon={
            <span
              className="grid size-10 place-items-center rounded-lg text-white"
              style={{ backgroundColor: branding.primaryColor }}
            >
              <Palette className="size-5" />
            </span>
          }
          title="Branding"
          rows={[
            {
              label: "Primary",
              value: (
                <span className="inline-flex items-center gap-2">
                  <span className="size-3 rounded-full" style={{ backgroundColor: branding.primaryColor }} />
                  <span className="font-mono text-xs tabular-nums">{branding.primaryColor}</span>
                </span>
              ),
            },
            { label: "Logo", value: branding.logoDataUrl ? "Uploaded" : "Skipped (you can add later)" },
          ]}
          delay={0.16}
        />

        <ReviewCard
          icon={
            <span className="grid size-10 place-items-center rounded-lg bg-violet-500/15 text-violet-700 dark:text-violet-300">
              <Sparkles className="size-5" />
            </span>
          }
          title="Features"
          subtitle={`${features.length} optional · core always on`}
          rows={[
            {
              label: "Enabled",
              value: enabledLabels.length > 0 ? enabledLabels.join(", ") : "Core only",
            },
          ]}
          delay={0.24}
        />

        <div className="!mt-6 rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-sm">
          <div className="flex items-start gap-2.5">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <div className="font-medium text-foreground">Free for first 3 months 🎉</div>
              <div className="text-xs text-muted-foreground">
                Trial automatically ends after 60 days. No credit card required.
              </div>
            </div>
          </div>
        </div>

        <StepNav
          primaryLabel={isCollege ? "Create college" : "Create school"}
          onBack={onBack}
          primaryLoading={submitting}
          finalStep
        />
      </form>
    </div>
  );
}

function featureLabels(features: Feature[]): string[] {
  const set = new Set<Feature>(features);
  return FEATURE_CATALOG
    .filter((c) => !c.core && set.has(c.feature as Feature))
    .map((c) => c.label);
}

function ReviewCard({
  icon,
  title,
  subtitle,
  rows,
  delay,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  rows: { label: string; value: React.ReactNode; icon?: React.ReactNode }[];
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className="group flex items-start gap-4 rounded-xl border bg-card p-4 shadow-soft-sm transition-shadow hover:shadow-soft"
    >
      <div className="shrink-0">{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold leading-tight">{title}</div>
            {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary"
          >
            <Pencil className="size-3" /> Edit
          </button>
        </div>
        <dl className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-3">
          {rows.map((r, i) => (
            <div key={i} className="text-xs">
              <dt className="text-muted-foreground">{r.label}</dt>
              <dd className="mt-0.5 inline-flex items-center gap-1 font-medium text-foreground/90">
                {r.icon} {r.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </motion.div>
  );
}
