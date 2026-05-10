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
  CalendarRange,
  Bus,
  Library,
  Bed,
  IdCard,
  CalendarDays,
  Briefcase,
  Inbox,
  Crown,
  Cake,
  MessageCircle,
  Wand2,
  Brain,
  Heart,
  type LucideIcon,
} from "lucide-react";
import { isFeatureEnabled, type Feature } from "@/lib/feature-flags";

export type NavRole = "admin" | "teacher" | "parent";

export interface NavItem {
  href: string;
  label: string;
  hindiHint?: string;
  icon: LucideIcon;
  badge?: number | string;
  /** Show in mobile bottom nav (max 5 items) */
  bottom?: boolean;
  /** Hide unless feature flag is enabled */
  flag?: Feature;
  /** "New" pip on freshly-released features */
  isNew?: boolean;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

const RAW_NAV: Record<NavRole, NavGroup[]> = {
  admin: [
    {
      items: [
        { href: "/dashboard/admin", label: "Dashboard", icon: LayoutDashboard, bottom: true },
        { href: "/dashboard/admin/principal", label: "Principal", icon: Crown, flag: "principalDashboard", isNew: true },
        { href: "/dashboard/admin/students", label: "Students", hindiHint: "vidyarthi", icon: Users, bottom: true },
        { href: "/dashboard/admin/teachers", label: "Teachers", hindiHint: "shikshak", icon: GraduationCap },
        { href: "/dashboard/admin/classes", label: "Classes", icon: School },
      ],
    },
    {
      label: "Day-to-day",
      items: [
        { href: "/dashboard/admin/attendance", label: "Attendance", hindiHint: "haazri", icon: CalendarCheck, bottom: true },
        { href: "/dashboard/admin/fees", label: "Fees", icon: IndianRupee, bottom: true },
        { href: "/dashboard/admin/homework", label: "Homework", icon: BookOpen },
        { href: "/dashboard/admin/exams", label: "Exams & Results", icon: Award },
        { href: "/dashboard/admin/notices", label: "Notices", icon: Megaphone, badge: 2 },
        { href: "/dashboard/admin/admissions", label: "Admissions", icon: Inbox, flag: "onlineAdmissions", isNew: true },
        { href: "/dashboard/admin/events", label: "Events", icon: CalendarDays, flag: "events", isNew: true },
        { href: "/dashboard/admin/whatsapp-bot", label: "WhatsApp Bot", icon: MessageCircle, flag: "whatsappBot", isNew: true },
      ],
    },
    {
      label: "Operations",
      items: [
        { href: "/dashboard/admin/timetable", label: "Timetable", icon: CalendarRange, flag: "timetable", isNew: true },
        { href: "/dashboard/admin/transport", label: "Transport", icon: Bus, flag: "transport", isNew: true },
        { href: "/dashboard/admin/library", label: "Library", icon: Library, flag: "library", isNew: true },
        { href: "/dashboard/admin/hostel", label: "Hostel", icon: Bed, flag: "hostel" },
        { href: "/dashboard/admin/staff", label: "Staff & Payroll", icon: Briefcase, flag: "staff", isNew: true },
        { href: "/dashboard/admin/id-cards", label: "ID Cards", icon: IdCard, flag: "idCards", isNew: true },
      ],
    },
    {
      label: "Insights",
      items: [
        { href: "/dashboard/admin/reports", label: "Reports", icon: BarChart3 },
        { href: "/dashboard/admin/insights", label: "Predictive Insights", icon: Brain, flag: "predictiveInsights", isNew: true },
        { href: "/dashboard/admin/wellbeing", label: "Wellbeing", icon: Heart, flag: "wellbeing", isNew: true },
        { href: "/dashboard/admin/wishes", label: "Auto-wishes", icon: Cake, flag: "autoWishes", isNew: true },
        { href: "/dashboard/admin/settings", label: "Settings", icon: Settings, bottom: true },
      ],
    },
  ],
  teacher: [
    {
      items: [
        { href: "/dashboard/teacher", label: "Home", icon: Home, bottom: true },
        { href: "/dashboard/teacher/classes", label: "My Classes", icon: School, bottom: true },
        { href: "/dashboard/teacher/attendance", label: "Attendance", hindiHint: "haazri", icon: CalendarCheck, bottom: true },
      ],
    },
    {
      items: [
        { href: "/dashboard/teacher/homework", label: "Homework", icon: BookOpen, bottom: true },
        { href: "/dashboard/teacher/marks", label: "Marks Entry", icon: Pencil },
        { href: "/dashboard/teacher/timetable", label: "My Timetable", icon: CalendarRange, flag: "timetable", isNew: true },
        { href: "/dashboard/teacher/ai", label: "AI Assistant", icon: Wand2, flag: "aiTeacherAssistant", isNew: true },
        { href: "/dashboard/teacher/notices", label: "Notices", icon: Megaphone, bottom: true },
      ],
    },
  ],
  parent: [
    {
      items: [
        { href: "/dashboard/parent", label: "Home", icon: Home, bottom: true },
        { href: "/dashboard/parent/attendance", label: "Attendance", icon: CalendarCheck, bottom: true },
        { href: "/dashboard/parent/fees", label: "Fees", icon: IndianRupee, bottom: true, badge: "due" },
      ],
    },
    {
      items: [
        { href: "/dashboard/parent/homework", label: "Homework", icon: BookOpen, bottom: true },
        { href: "/dashboard/parent/results", label: "Results", icon: Award },
        { href: "/dashboard/parent/notices", label: "Notices", icon: Megaphone, bottom: true, badge: 3 },
        { href: "/dashboard/parent/timetable", label: "Timetable", icon: CalendarRange, flag: "timetable", isNew: true },
        { href: "/dashboard/parent/transport", label: "Transport", icon: Bus, flag: "transport", isNew: true },
        { href: "/dashboard/parent/library", label: "Library", icon: Library, flag: "library", isNew: true },
        { href: "/dashboard/parent/events", label: "Events", icon: CalendarDays, flag: "events", isNew: true },
        { href: "/dashboard/parent/wellbeing", label: "Wellbeing", icon: Heart, flag: "wellbeing", isNew: true },
      ],
    },
  ],
};

function filterByFlags(groups: NavGroup[]): NavGroup[] {
  return groups
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => !i.flag || isFeatureEnabled(i.flag)),
    }))
    .filter((g) => g.items.length > 0);
}

export const NAV_BY_ROLE: Record<NavRole, NavGroup[]> = {
  admin: filterByFlags(RAW_NAV.admin),
  teacher: filterByFlags(RAW_NAV.teacher),
  parent: filterByFlags(RAW_NAV.parent),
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
