"use server";

import { revalidatePath } from "next/cache";
import { updateWishesSettings, type WishesSettings } from "@/lib/wishes-store";

export async function saveWishesSettings(patch: Partial<WishesSettings>) {
  const next = updateWishesSettings(patch);
  revalidatePath("/dashboard/admin/wishes");
  revalidatePath("/dashboard/admin/principal");
  return next;
}
