import { NextResponse } from "next/server";
import { z } from "zod";
import { addCampus, removeCampus, updateCampus } from "@/lib/org/store";
import { getCurrentOrganisation } from "@/lib/org/server";

const addSchema = z.object({
  action: z.literal("add"),
  name: z.string().min(2),
  city: z.string().min(2),
  address: z.string().optional(),
  phone: z.string().nullable().optional(),
});

const removeSchema = z.object({
  action: z.literal("remove"),
  id: z.string().min(1),
});

const primarySchema = z.object({
  action: z.literal("primary"),
  id: z.string().min(1),
});

const bodySchema = z.union([addSchema, removeSchema, primarySchema]);

export async function POST(req: Request) {
  const org = await getCurrentOrganisation();
  let parsed;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  if (parsed.action === "add") {
    const created = addCampus(org.id, {
      name: parsed.name,
      city: parsed.city,
      address: parsed.address,
      phone: parsed.phone ?? null,
      isPrimary: false,
    });
    if (!created) return NextResponse.json({ error: "Failed" }, { status: 400 });
    return NextResponse.json({ campus: created });
  }
  if (parsed.action === "remove") {
    const ok = removeCampus(org.id, parsed.id);
    if (!ok) return NextResponse.json({ error: "Cannot remove" }, { status: 400 });
    return NextResponse.json({ ok: true });
  }
  // primary
  const updated = updateCampus(org.id, parsed.id, { isPrimary: true });
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ campus: updated });
}
