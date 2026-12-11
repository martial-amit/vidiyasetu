import Link from "next/link";
import type { ReactNode } from "react";

export const field = "w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
export const button = "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2";
export const secondaryButton = "inline-flex min-h-10 items-center justify-center rounded-lg border bg-background px-3 py-2 text-sm font-semibold hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export function BrandLink() {
  return <Link href="/" className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight">
    <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-blue-700 text-sm font-bold text-white">V</span>
    Vidiya Setu
  </Link>;
}

export function FormField({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid gap-1.5 text-sm font-medium">{label}{children}</label>;
}

export function Panel({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return <section id={id} className="scroll-mt-6 rounded-2xl border bg-card p-5 sm:p-6">
    <h2 className="mb-4 text-lg font-semibold tracking-tight">{title}</h2>
    {children}
  </section>;
}

export function Notice({ children, tone = "error" }: { children: ReactNode; tone?: "success" | "error" }) {
  const color = tone === "success"
    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
    : "border-amber-200 bg-amber-50 text-amber-950";
  return <p role="status" className={"rounded-lg border px-4 py-3 text-sm " + color}>{children}</p>;
}
