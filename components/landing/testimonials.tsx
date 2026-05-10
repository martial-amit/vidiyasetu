"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Quote, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./features-bento";

const testimonials = [
  {
    quote:
      "Pehle 4 log fees collection sambhalte the. Ab 1 banda, aur galtiyan zero. Saarthi ne hamare school ka roz ka 3 ghante bachaya.",
    name: "Ramesh Yadav",
    role: "Principal, Vidya Mandir Public School",
    city: "Lucknow, UP",
    initials: "RY",
    color: "from-amber-400 to-rose-500",
  },
  {
    quote:
      "Parents ko WhatsApp pe sab milta hai — fees, attendance, homework. App download karne ka jhanjhat khatam. 90% parents ab engaged hain.",
    name: "Sunita Sharma",
    role: "Director, Saraswati Vidyalaya",
    city: "Indore, MP",
    initials: "SS",
    color: "from-emerald-400 to-cyan-500",
  },
  {
    quote:
      "Sabse pehle Hindi UI dekhi, fir 24 ghante me setup ho gaya. Mere senior teachers, jo kabhi computer nahi chalaye, ab attendance khud le rahe hain.",
    name: "Anil Kumar",
    role: "Founder, Bharat Vidya Niketan",
    city: "Patna, Bihar",
    initials: "AK",
    color: "from-primary to-violet-500",
  },
  {
    quote:
      "Result card 2 din lagte the print kare ke liye. Saarthi me Excel upload kiya, 1 minute me 240 PDF taiyaar. Game changer hai.",
    name: "Meena Joshi",
    role: "Vice Principal, Adarsh Public School",
    city: "Jaipur, Rajasthan",
    initials: "MJ",
    color: "from-rose-400 to-orange-500",
  },
  {
    quote:
      "Bachon ki absent hone pe parents ko turant pata chal jaata hai. Trust badha hai parents ka. Admissions bhi 18% badhe is saal.",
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
              Principals, teachers, parents — <span className="text-primary">sab khush.</span>
            </>
          }
          subtitle="Tier-2 aur tier-3 cities ke schools ke real feedback. Ek school ek month free use kar ke decide karta hai."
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
