"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./features-bento";

const tiers = [
  {
    id: "starter",
    name: "Starter",
    price: 15,
    priceLabel: "₹15",
    cadence: "/student/month",
    tagline: "Chhote schools ke liye perfect",
    features: [
      "Up to 300 students",
      "Attendance + WhatsApp alerts",
      "Fees collection (UPI)",
      "Basic reports",
      "Email support",
    ],
    cta: "Free 3 months",
  },
  {
    id: "pro",
    name: "Pro",
    price: 25,
    priceLabel: "₹25",
    cadence: "/student/month",
    tagline: "Most schools yahin se start karte hain",
    features: [
      "Unlimited students",
      "Sab Starter features",
      "Homework + Results modules",
      "Branded report cards",
      "Custom WhatsApp templates",
      "Priority support (Hindi/English)",
    ],
    cta: "Start free trial",
    featured: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: null,
    priceLabel: "Custom",
    cadence: "let's talk",
    tagline: "Multi-branch chains, 2000+ students",
    features: [
      "Multi-branch dashboard",
      "Dedicated account manager",
      "Custom integrations (ERP/SAP)",
      "On-site training",
      "SLA + 24×7 support",
    ],
    cta: "Talk to sales",
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="relative py-24 sm:py-32">
      <div className="container">
        <SectionHeader
          eyebrow="Pricing"
          title={
            <>
              Honest pricing.<span className="text-primary"> No hidden charges.</span>
            </>
          }
          subtitle="Per student, per month. Card switch karein anytime. First 3 months — bilkul free."
        />

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {tiers.map((tier, i) => (
            <motion.div
              key={tier.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -4, transition: { duration: 0.3 } }}
              className={cn(
                "group relative flex flex-col rounded-2xl border bg-card p-7",
                tier.featured
                  ? "border-primary/40 bg-gradient-to-b from-primary/[0.04] to-transparent shadow-soft-lg ring-1 ring-primary/20"
                  : "shadow-soft-sm"
              )}
              data-cursor="hover"
            >
              {tier.featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge variant="default" className="rounded-full px-3 py-1 shadow-glow">
                    <Sparkles className="mr-1 size-3" />
                    Most Popular
                  </Badge>
                </div>
              )}

              <div className="flex items-baseline justify-between">
                <h3 className="text-lg font-semibold">{tier.name}</h3>
                {tier.id === "starter" && (
                  <Badge variant="success" className="rounded-full">
                    3 months free
                  </Badge>
                )}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{tier.tagline}</p>

              <div className="mt-6 flex items-baseline gap-1.5">
                <div className="text-5xl font-semibold tracking-tight">{tier.priceLabel}</div>
                <div className="text-sm text-muted-foreground">{tier.cadence}</div>
              </div>

              <Button
                asChild
                size="lg"
                variant={tier.featured ? "glow" : "outline"}
                className="mt-6 w-full rounded-xl"
              >
                <Link href="#demo">
                  {tier.cta}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>

              <ul className="mt-7 space-y-3 text-sm">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                        tier.featured ? "bg-primary text-primary-foreground" : "bg-secondary"
                      )}
                    >
                      <Check className={cn("size-3", tier.featured ? "" : "text-foreground/70")} />
                    </span>
                    <span className="text-foreground/80">{f}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <p className="mt-10 text-center text-xs text-muted-foreground">
          Prices in INR. Annual billing pe additional 15% off. GST extra as applicable.
        </p>
      </div>
    </section>
  );
}
