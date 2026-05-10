"use client";

import { motion } from "framer-motion";
import { GraduationCap, ShieldCheck, Sparkles } from "lucide-react";
import type { PublicSchoolDTO } from "@/lib/admissions-store";

export function AdmissionsHero({ school }: { school: PublicSchoolDTO }) {
  return (
    <header className="relative overflow-hidden border-b">
      <div
        className="absolute inset-0 -z-10 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 10%, rgba(0,0,0,0.5) 0, transparent 40%), radial-gradient(circle at 80% 90%, rgba(0,0,0,0.5) 0, transparent 40%)",
        }}
      />
      <div className="container mx-auto flex flex-col items-center gap-6 px-4 py-16 text-center sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium shadow-soft-sm"
        >
          <span
            className="size-1.5 rounded-full"
            style={{ backgroundColor: school.primaryColor }}
            aria-hidden
          />
          Admissions open · {school.academicYear}
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="grid place-items-center"
        >
          <div
            className="grid size-16 place-items-center rounded-2xl shadow-soft-md"
            style={{ backgroundColor: school.primaryColor }}
          >
            <GraduationCap className="size-8 text-white" />
          </div>
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="max-w-3xl text-balance text-3xl font-extrabold tracking-tight sm:text-5xl"
        >
          Apply to {school.name}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="max-w-2xl text-balance text-base text-muted-foreground sm:text-lg"
        >
          Fast, paperless application for {school.city}.
          {school.motto && <em className="block pt-2 text-sm font-medium not-italic text-foreground/70">&ldquo;{school.motto}&rdquo;</em>}
        </motion.p>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs text-muted-foreground"
        >
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-emerald-600" />
            Secure payment via Razorpay
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="size-3.5 text-amber-500" />
            Status update on WhatsApp
          </span>
          {school.established && (
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1 rounded-full bg-foreground/30" />
              Estd. {school.established}
            </span>
          )}
        </motion.div>
      </div>
    </header>
  );
}
