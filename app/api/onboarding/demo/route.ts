import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { cookies } from "next/headers";
import { createDemoOrganisation } from "@/lib/org/store";
import { ORG_COOKIE, CAMPUS_COOKIE } from "@/lib/org/server";
import { enforceRateLimit } from "@/lib/quota-middleware";

const bodySchema = z.object({
  name: z.string().min(2),
  type: z.enum(["SCHOOL", "COLLEGE"]),
  city: z.string().optional(),
});

export async function POST(req: NextRequest) {
  // Public endpoint — anyone can hit it to provision a demo org. 5 per
  // 10 minutes per IP is generous for legitimate demos, tight enough to
  // stop spammers from filling the demo store.
  const limited = enforceRateLimit(req, { limit: 5, windowMs: 600_000, bucket: "demo-onboarding" });
  if (limited) return limited;

  let parsed;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const org = createDemoOrganisation(parsed);
  const primary = org.campuses.find((c) => c.isPrimary) ?? org.campuses[0]!;

  const store = await cookies();
  store.set(ORG_COOKIE, org.id, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  store.set(CAMPUS_COOKIE, primary.id, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });

  return NextResponse.json({ id: org.id, slug: org.slug, primaryCampusId: primary.id });
}
