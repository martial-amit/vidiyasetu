import { notFound } from "next/navigation";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { AiTeacherClient } from "./ai-teacher-client";

export const metadata = { title: "AI Teacher Assistant" };

export default async function AiTeacherPage() {
  if (!isFeatureEnabled("aiTeacherAssistant")) notFound();
  return <AiTeacherClient />;
}
