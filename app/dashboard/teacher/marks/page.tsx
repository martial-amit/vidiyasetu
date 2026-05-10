import { listExams, listResultsForExam, getExam } from "@/lib/exams-store";
import { MarksGridClient } from "./marks-grid-client";
import { redirect } from "next/navigation";

export const metadata = { title: "Marks entry" };

interface Props {
  searchParams: Promise<{ exam?: string }>;
}

export default async function MarksPage({ searchParams }: Props) {
  const sp = await searchParams;
  const exams = listExams();
  // Default to first GRADING exam, else first
  const candidate = sp.exam ?? exams.find((e) => e.status === "GRADING")?.id ?? exams[0]?.id;
  if (!candidate) {
    return <div className="p-8 text-center text-sm text-muted-foreground">Koi exam nahi mila.</div>;
  }
  if (!sp.exam) redirect(`/dashboard/teacher/marks?exam=${candidate}`);

  const exam = getExam(candidate);
  if (!exam) redirect("/dashboard/teacher");
  const rows = listResultsForExam(candidate);
  return <MarksGridClient exam={exam} initialRows={rows} allExams={exams} />;
}
