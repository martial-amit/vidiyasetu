import { notFound } from "next/navigation";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { getWishesSettings, listUpcomingWishes } from "@/lib/wishes-store";
import { WishesClient } from "./wishes-client";

export const metadata = { title: "Auto-wishes · Admin" };

export default async function WishesAdminPage() {
  if (!isFeatureEnabled("autoWishes")) notFound();
  return (
    <WishesClient
      initialSettings={getWishesSettings()}
      upcomingWishes={listUpcomingWishes(30)}
    />
  );
}
