import { listTickets } from "@/lib/ops-store";
import { SupportClient } from "./support-client";

export const metadata = { title: "Ops · Support" };

export default async function OpsSupportPage() {
  return <SupportClient initialTickets={listTickets()} />;
}
