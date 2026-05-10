"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getBottomNavForOrg, type NavRole } from "./nav-config";
import { useOrganisation } from "@/components/providers/organisation-provider";

export function BottomNav({ role }: { role: NavRole }) {
  const pathname = usePathname();
  const { org } = useOrganisation();
  const items = React.useMemo(() => getBottomNavForOrg(role, org), [role, org]);

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" &&
              item.href !== "/teacher" &&
              item.href !== "/parent" &&
              pathname.startsWith(item.href + "/"));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex h-14 flex-col items-center justify-center gap-0.5 px-2 text-[10px] font-medium transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="bottom-active"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-x-3 top-0 h-[2px] rounded-b-full bg-primary"
                  />
                )}
                <span className="relative">
                  <Icon className={cn("size-5", isActive && "text-primary")} />
                  {item.badge != null && (
                    <Badge
                      variant={typeof item.badge === "string" ? "warning" : "default"}
                      className="absolute -right-2 -top-1 h-3.5 min-w-3.5 px-1 text-[8px] leading-none"
                    >
                      {item.badge}
                    </Badge>
                  )}
                </span>
                <span className="leading-none">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
