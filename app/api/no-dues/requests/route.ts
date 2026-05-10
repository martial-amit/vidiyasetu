import { NextResponse } from "next/server";
import { z } from "zod";
import { createClearanceRequest } from "@/lib/no-dues-store";

const bodySchema = z.object({
  studentId: z.string().min(1),
  reason: z.enum(["TC", "TRANSCRIPT", "YEAR_END", "OTHER"]),
  reasonNote: z.string().optional(),
});

export async function POST(req: Request) {
  let parsed;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const created = createClearanceRequest(parsed);
  if (!created) return NextResponse.json({ error: "Student not found" }, { status: 404 });
  return NextResponse.json({ request: created });
}
