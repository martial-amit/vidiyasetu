"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { BarChart3, IndianRupee, Layers } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/dashboard/admin/fees/collection", label: "Collection", icon: IndianRupee },
  { href: "/dashboard/admin/fees/structure", label: "Structure", icon: Layers },
  { href: "/dashboard/admin/fees/reports", label: "Reports", icon: BarChart3 },
];

export function FeesTabs() {
  const pathname = usePathname();

  return (
    <>
      <PageHeader title="Fees" subtitle="Collection, structures, defaulters, revenue — sab ek jagah." />
      <div role="tablist" className="-mt-2 flex flex-wrap gap-1 border-b">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = pathname === t.href || pathname.startsWith(t.href + "/");
          return (
            <Link
              key={t.href}
              href={t.href}
              role="tab"
              aria-selected={active}
              className={cn(
                "relative inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-4" />
              {t.label}
              {active && (
                <motion.span
                  layoutId="fees-tab"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-x-1 -bottom-px h-[2px] rounded-full bg-primary"
                />
              )}
            </Link>
          );
        })}
      </div>
    </>
  );
}
