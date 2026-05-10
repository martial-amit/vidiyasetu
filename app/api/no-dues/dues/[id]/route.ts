import { NextResponse } from "next/server";
import { z } from "zod";
import { payDue, waiveDue } from "@/lib/no-dues-store";

const bodySchema = z.object({
  action: z.enum(["pay", "waive"]),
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
  const updated =
    parsed.action === "pay"
      ? payDue(id, parsed.by)
      : waiveDue(id, parsed.by);
  if (!updated) return NextResponse.json({ error: "Not found or already resolved" }, { status: 400 });
  return NextResponse.json({ due: updated });
}
