import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BarChart3,
  Building2,
  Gauge,
  HeartPulse,
  LifeBuoy,
  Receipt,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/config";
import type { LucideIcon } from "lucide-react";

export const metadata = { title: "Vidiya Setu Ops" };

interface NavLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV: NavLink[] = [
  { href: "/admin", label: "Overview", icon: TrendingUp },
  { href: "/admin/schools", label: "Schools", icon: Building2 },
  { href: "/admin/billing", label: "Billing", icon: Receipt },
  { href: "/admin/quotas", label: "Quotas", icon: Gauge },
  { href: "/admin/support", label: "Support", icon: LifeBuoy },
  { href: "/admin/system", label: "System health", icon: HeartPulse },
  { href: "/admin/incidents", label: "Incidents", icon: ShieldAlert },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
];

/**
 * Vidiya Setu internal-ops portal. Distinct from /dashboard which is the
 * school-facing app. Only SUPER_ADMIN may enter; everyone else is sent
 * to their role home. In demo mode we let the demo user through so the
 * page can be inspected without a Clerk login.
 */
export default async function AdminOpsLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  if (user.role !== "SUPER_ADMIN" && !isDemoMode) {
    redirect(user.role === "SCHOOL_ADMIN" ? "/dashboard/admin" : user.role === "TEACHER" ? "/dashboard/teacher" : "/dashboard/parent");
  }

  return (
    <div className="min-h-dvh bg-secondary/30">
      <header className="sticky top-0 z-40 border-b bg-card/85 backdrop-blur">
        <div className="container mx-auto flex items-center gap-6 px-4 py-3">
          <Link href="/admin" className="flex items-center gap-2 font-bold">
            <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 text-xs font-extrabold text-white">
              S
            </span>
            <span>Vidiya Setu</span>
            <span className="rounded-full border bg-rose-500/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-rose-700">
              Ops
            </span>
          </Link>
          <nav className="hidden items-center gap-0.5 md:flex">
            {NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <Icon className="size-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
            <span className="hidden sm:inline">Signed in as</span>
            <span className="font-medium text-foreground">{user.email ?? user.firstName}</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
