import { DashboardLayout } from "@/components/dashboard/layout";
import { AskAiFab } from "@/components/ai/ask-ai-fab";

export const metadata = { title: "Teacher" };

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardLayout role="teacher">
      {children}
      <AskAiFab />
    </DashboardLayout>
  );
}
