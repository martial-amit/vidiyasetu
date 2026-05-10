import { NextResponse } from "next/server";
import { z } from "zod";
import { setOrganisationFeatures } from "@/lib/org/store";
import { getCurrentOrganisation } from "@/lib/org/server";

const FEATURE_VALUES = [
  "timetable",
  "transport",
  "idCards",
  "onlineAdmissions",
  "events",
  "library",
  "hostel",
  "staff",
  "ptChat",
  "principalDashboard",
  "autoWishes",
  "noDues",
  "whatsappBot",
  "aiTeacherAssistant",
  "predictiveInsights",
  "wellbeing",
] as const;

const bodySchema = z.object({
  features: z.array(z.enum(FEATURE_VALUES)),
});

export async function POST(req: Request) {
  let parsed;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const org = await getCurrentOrganisation();
  const updated = setOrganisationFeatures(org.id, parsed.features);
  if (!updated) return NextResponse.json({ error: "Org not found" }, { status: 404 });

  return NextResponse.json({ id: updated.id, features: updated.features });
}
