import {
  LayoutDashboard,
  Users,
  GraduationCap,
  School,
  CalendarCheck,
  IndianRupee,
  BookOpen,
  Award,
  Megaphone,
  BarChart3,
  Settings,
  Home,
  Pencil,
  type LucideIcon,
} from "lucide-react";

export type NavRole = "admin" | "teacher" | "parent";

export interface NavItem {
  href: string;
  label: string;
  hindiHint?: string;
  icon: LucideIcon;
  badge?: number | string;
  /** Show in mobile bottom nav (max 5 items) */
  bottom?: boolean;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

export const NAV_BY_ROLE: Record<NavRole, NavGroup[]> = {
  admin: [
    {
      items: [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, bottom: true },
        { href: "/dashboard/admin/students", label: "Students", hindiHint: "vidyarthi", icon: Users, bottom: true },
        { href: "/dashboard/admin/teachers", label: "Teachers", hindiHint: "shikshak", icon: GraduationCap },
        { href: "/dashboard/admin/classes", label: "Classes", icon: School },
      ],
    },
    {
      label: "Day-to-day",
      items: [
        { href: "/dashboard/attendance", label: "Attendance", hindiHint: "haazri", icon: CalendarCheck, bottom: true },
        { href: "/dashboard/fees", label: "Fees", icon: IndianRupee, bottom: true },
        { href: "/dashboard/homework", label: "Homework", icon: BookOpen },
        { href: "/dashboard/exams", label: "Exams & Results", icon: Award },
        { href: "/dashboard/notices", label: "Notices", icon: Megaphone, badge: 2 },
      ],
    },
    {
      label: "Insights",
      items: [
        { href: "/dashboard/reports", label: "Reports", icon: BarChart3 },
        { href: "/dashboard/settings", label: "Settings", icon: Settings, bottom: true },
      ],
    },
  ],
  teacher: [
    {
      items: [
        { href: "/teacher", label: "Home", icon: Home, bottom: true },
        { href: "/teacher/classes", label: "My Classes", icon: School, bottom: true },
        { href: "/teacher/attendance", label: "Attendance", hindiHint: "haazri", icon: CalendarCheck, bottom: true },
      ],
    },
    {
      items: [
        { href: "/teacher/homework", label: "Homework", icon: BookOpen, bottom: true },
        { href: "/teacher/marks", label: "Marks Entry", icon: Pencil },
        { href: "/teacher/notices", label: "Notices", icon: Megaphone, bottom: true },
      ],
    },
  ],
  parent: [
    {
      items: [
        { href: "/parent", label: "Home", icon: Home, bottom: true },
        { href: "/parent/attendance", label: "Attendance", icon: CalendarCheck, bottom: true },
        { href: "/parent/fees", label: "Fees", icon: IndianRupee, bottom: true, badge: "due" },
      ],
    },
    {
      items: [
        { href: "/parent/homework", label: "Homework", icon: BookOpen, bottom: true },
        { href: "/parent/results", label: "Results", icon: Award },
        { href: "/parent/notices", label: "Notices", icon: Megaphone, bottom: true, badge: 3 },
      ],
    },
  ],
};

export function getBottomNavItems(role: NavRole): NavItem[] {
  return NAV_BY_ROLE[role]
    .flatMap((g) => g.items)
    .filter((i) => i.bottom)
    .slice(0, 5);
}

export function flatNavItems(role: NavRole): NavItem[] {
  return NAV_BY_ROLE[role].flatMap((g) => g.items);
}
