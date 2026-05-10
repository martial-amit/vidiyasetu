"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Compass, Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/components/providers/language-provider";

export default function NotFound() {
  const t = useT();
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-background px-4">
      <div aria-hidden className="absolute inset-0 -z-10 bg-aurora opacity-50" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid mask-fade-y opacity-40" />

      <div className="mx-auto w-full max-w-xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur"
        >
          <Compass className="size-3.5 text-primary" />
          {t("Page not found · 404", "Page not found · 404")}
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl"
        >
          {t("Looks like you've", "Lagta hai aap")}{" "}
          <span className="bg-gradient-to-r from-primary via-blue-600 to-violet-600 bg-clip-text text-transparent">
            {t("wandered off.", "kahin aur")}
          </span>
          {t("", " aa gaye.")}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="mx-auto mt-4 max-w-md text-balance text-base text-muted-foreground"
        >
          {t(
            "This page doesn't exist — or it has been removed. Try going back, or start from the home page.",
            "Yeh page exist nahi karta — ya hum ne hata diya hai. Wapas ja kar koshish karein, ya home page se start karein."
          )}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <Button asChild variant="outline" size="lg" onClick={() => history.back()}>
            <Link href="#" onClick={(e) => { e.preventDefault(); history.back(); }}>
              <ArrowLeft className="size-4" /> {t("Go back", "Go back")}
            </Link>
          </Button>
          <Button asChild size="lg" variant="glow">
            <Link href="/">
              <Home className="size-4" /> {t("Home page", "Home page")}
            </Link>
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="mt-12 grid gap-3 sm:grid-cols-3"
        >
          {[
            { href: "/dashboard/admin", label: t("Admin dashboard", "Admin dashboard") },
            { href: "/dashboard/teacher", label: t("Teacher home", "Teacher home") },
            { href: "/dashboard/parent", label: t("Parent home", "Parent home") },
          ].map((q) => (
            <Link
              key={q.href}
              href={q.href}
              className="group flex items-center gap-2.5 rounded-xl border bg-card/70 p-3 text-left text-sm backdrop-blur transition-all hover:-translate-y-px hover:border-primary/40 hover:shadow-soft-sm"
            >
              <Search className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
              <span className="flex-1 truncate">{q.label}</span>
              <span className="text-xs text-muted-foreground">↗</span>
            </Link>
          ))}
        </motion.div>
      </div>
    </main>
  );
}
