"use client";

import { motion } from "framer-motion";
import { Building2, GraduationCap, Mail, MapPin, Palette, Phone, Pencil, User, Sparkles } from "lucide-react";
import { Heading } from "./step-school";
import { StepNav, type OnboardingState } from "../onboarding-flow";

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

export function StepReview({ state, onBack, onSubmit, submitting }: Props) {
  const { school, contact, branding } = state;

  return (
    <div>
      <Heading
        title="Almost done! ✨"
        subtitle="Ek baar review karein — phir hum aapka school create kar denge."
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
              <img src={branding.logoDataUrl} alt="" className="size-10 rounded-lg object-cover" />
            ) : (
              <span
                className="grid size-10 place-items-center rounded-lg text-white"
                style={{ backgroundColor: branding.primaryColor }}
              >
                {school.type === "COLLEGE" ? <GraduationCap className="size-5" /> : <Building2 className="size-5" />}
              </span>
            )
          }
          title={school.schoolName || "Your school"}
          rows={[
            { label: "Type", value: school.type === "COLLEGE" ? "College" : "School" },
            { label: "Board", value: BOARD_LABELS[school.board] ?? school.board },
            { label: "City", value: school.city, icon: <MapPin className="size-3.5" /> },
          ]}
          delay={0}
        />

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

        <div className="!mt-6 rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-sm">
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <div className="font-medium text-foreground">Free for first 3 months 🎉</div>
              <div className="text-xs text-muted-foreground">
                Trial automatically end ho jayega 60 din me. No credit card required.
              </div>
            </div>
          </div>
        </div>

        <StepNav
          primaryLabel="Create school"
          onBack={onBack}
          primaryLoading={submitting}
          finalStep
        />
      </form>
    </div>
  );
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
            // Form-level "edit" can be added later; for now just visual affordance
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
