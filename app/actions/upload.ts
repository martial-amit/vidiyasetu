"use server";

import path from "node:path";
import fs from "node:fs/promises";
import { features } from "@/lib/config";

/**
 * Saves a base64 / data URL or remote URL to either Supabase Storage (when
 * configured) or `/public/uploads/` as a dev fallback. Returns a URL the UI
 * can use immediately.
 *
 * TODO(prod): when Supabase is configured, swap the fallback for `from(bucket)
 * .upload()` calls under school-{schoolId}/students/.
 */
export async function uploadAvatar({
  dataUrl,
  scope,
  filename,
}: {
  dataUrl: string;
  scope: "students" | "teachers";
  filename: string;
}): Promise<{ url: string }> {
  // Already a remote URL — just return it (dicebear / external)
  if (dataUrl.startsWith("http")) return { url: dataUrl };

  if (features.storage) {
    // TODO(prod): upload to Supabase via @supabase/supabase-js
    // const { data, error } = await supabase.storage
    //   .from(`school-${schoolId}`)
    //   .upload(`${scope}/${filename}`, blob);
  }

  // Dev fallback: persist to /public/uploads/{scope}/
  const m = /^data:(image\/[a-z+]+);base64,(.+)$/i.exec(dataUrl);
  if (!m) throw new Error("Invalid image data URL");
  const ext = m[1]!.split("/")[1]!.replace("svg+xml", "svg");
  const buf = Buffer.from(m[2]!, "base64");

  const dir = path.join(process.cwd(), "public", "uploads", scope);
  await fs.mkdir(dir, { recursive: true });
  const safeName = filename.replace(/[^a-z0-9_-]/gi, "_") + "." + ext;
  await fs.writeFile(path.join(dir, safeName), buf);

  return { url: `/uploads/${scope}/${safeName}` };
}
