import { DashboardLayout } from "@/components/dashboard/layout";

export const metadata = { title: "Teacher" };

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout role="teacher">{children}</DashboardLayout>;
}
