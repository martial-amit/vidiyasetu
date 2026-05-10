import { NextResponse } from "next/server";
import { z } from "zod";
import { setDepartmentStatus, ALL_DEPARTMENTS } from "@/lib/no-dues-store";

const bodySchema = z.object({
  department: z.enum(ALL_DEPARTMENTS as unknown as [string, ...string[]]),
  status: z.enum(["PENDING", "CLEARED", "REJECTED"]),
  note: z.string().optional(),
  by: z.string().optional(),
});

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  let parsed;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const updated = setDepartmentStatus(
    id,
    parsed.department as never,
    parsed.status,
    parsed.by ?? "Admin Office",
    parsed.note
  );
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ request: updated });
}
