import { usesSupabaseAuth } from "@/lib/live-config";
import { workspaceAccess } from "@/lib/live-auth";
import { appRedirect, liveForm } from "@/lib/live-request";
import { addClass, addStudent, recordPayment, setupSchool, studentStatus, uniqueConflict } from "@/lib/school-workspace";

export async function POST(request: Request, context: { params: Promise<{ operation: string }> }) {
  if (!usesSupabaseAuth()) return new Response(null, { status: 404 });
  const form = await liveForm(request);
  if (!form) return new Response("Invalid request", { status: 403 });
  const { operation } = await context.params;

  try {
    const access = await workspaceAccess();
    if (access.kind === "signed-out") return appRedirect("/sign-in", request);
    if (operation === "setup" && access.kind === "setup") {
      const outcome = await setupSchool(access.identity, form);
      return appRedirect("/workspace?notice=" + outcome, request);
    }
    if (access.kind !== "school") return new Response("School access required", { status: 403 });

    const schoolId = access.school.id;
    let outcome: string;
    switch (operation) {
      case "class": outcome = await addClass(schoolId, form); break;
      case "student": outcome = await addStudent(schoolId, form); break;
      case "student-status": outcome = await studentStatus(schoolId, form); break;
      case "payment": outcome = await recordPayment({ schoolId, userId: access.user.id }, form); break;
      default: return new Response(null, { status: 404 });
    }
    return appRedirect("/workspace?notice=" + outcome, request);
  } catch (error) {
    if (uniqueConflict(error)) return appRedirect("/workspace?notice=duplicate", request);
    console.error("Workspace write failed", error instanceof Error ? error.name : "UnknownError");
    return appRedirect("/workspace?notice=failed", request);
  }
}
