"use server";

import { revalidatePath } from "next/cache";
import { updateWishesSettings, type WishesSettings } from "@/lib/wishes-store";

function tinyDelay(ms = 140) {
  return new Promise<void>((r) => setTimeout(r, ms + Math.random() * 80));
}

export async function saveWishesSettings(patch: Partial<WishesSettings>) {
  await tinyDelay();
  const next = updateWishesSettings(patch);
  revalidatePath("/dashboard/admin/wishes");
  revalidatePath("/dashboard/admin/principal");
  return next;
}
