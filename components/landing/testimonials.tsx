"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Quote, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./features-bento";

const testimonials = [
  {
    quote:
      "We used to need 4 people to handle fees collection. Now one person manages it, with zero errors. Vidiya Setu saves us 3 hours every single day.",
    name: "Ramesh Yadav",
    role: "Principal, Vidya Mandir Public School",
    city: "Lucknow, UP",
    initials: "RY",
    color: "from-amber-400 to-rose-500",
  },
  {
    quote:
      "Parents get everything on WhatsApp — fees, attendance, homework. No app downloads, no friction. 90% of our parents are now actively engaged.",
    name: "Sunita Sharma",
    role: "Director, Saraswati Vidyalaya",
    city: "Indore, MP",
    initials: "SS",
    color: "from-emerald-400 to-cyan-500",
  },
  {
    quote:
      "The Hindi UI sold me first, then we were live in 24 hours. My senior teachers, who&apos;d never touched a computer, are now marking attendance themselves.",
    name: "Anil Kumar",
    role: "Founder, Bharat Vidya Niketan",
    city: "Patna, Bihar",
    initials: "AK",
    color: "from-primary to-violet-500",
  },
  {
    quote:
      "Printing report cards used to take two days. With Vidiya Setu, I uploaded an Excel and got 240 PDFs ready in a minute. A genuine game changer.",
    name: "Meena Joshi",
    role: "Vice Principal, Adarsh Public School",
    city: "Jaipur, Rajasthan",
    initials: "MJ",
    color: "from-rose-400 to-orange-500",
  },
  {
    quote:
      "When a child is absent, parents get notified instantly. Parent trust has gone up — and admissions are up 18% this year.",
    name: "Harpreet Singh",
    role: "Admin, Khalsa International School",
    city: "Ludhiana, Punjab",
    initials: "HS",
    color: "from-cyan-400 to-blue-600",
  },
];

export function Testimonials() {
  // Triple to give marquee enough material
  const loop = [...testimonials, ...testimonials];

  return (
    <section id="testimonials" className="relative overflow-hidden py-24 sm:py-32">
      <div className="container">
        <SectionHeader
          eyebrow="Testimonials"
          title={
            <>
              Principals, teachers, parents — <span className="text-primary">all happy.</span>
            </>
          }
          subtitle="Real feedback from schools across tier-2 and tier-3 cities. Most decide after one free month of use."
        />
      </div>

      <div className="relative mt-14 mask-fade-x">
        <motion.div
          className="flex w-max gap-5 px-6"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 50, ease: "linear", repeat: Infinity }}
          whileHover={{ animationPlayState: "paused" }}
        >
          {loop.map((t, i) => (
            <TestimonialCard key={i} t={t} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function TestimonialCard({
  t,
}: {
  t: (typeof testimonials)[number];
}) {
  return (
    <figure
      className="flex w-[340px] shrink-0 flex-col rounded-2xl border bg-card p-6 shadow-soft-sm sm:w-[400px]"
      data-cursor="hover"
    >
      <div className="flex items-center justify-between">
        <Quote className="size-5 text-primary/60" />
        <div className="flex gap-0.5 text-amber-500">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className="size-3.5 fill-current" />
          ))}
        </div>
      </div>
      <blockquote className="mt-4 flex-1 text-balance text-sm leading-relaxed text-foreground/85">
        “{t.quote}”
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t pt-4">
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br text-sm font-semibold text-white",
            t.color
          )}
        >
          {t.initials}
        </span>
        <div className="text-xs">
          <div className="font-semibold text-foreground">{t.name}</div>
          <div className="text-muted-foreground">
            {t.role} · {t.city}
          </div>
        </div>
      </figcaption>
    </figure>
  );
}
