import { notFound } from "next/navigation";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { listBotConversations } from "@/lib/whatsapp-bot";
import { WhatsappBotClient } from "./whatsapp-bot-client";

export const metadata = { title: "WhatsApp Bot · Admin" };

export default async function WhatsappBotPage() {
  if (!isFeatureEnabled("whatsappBot")) notFound();
  return <WhatsappBotClient initialConversations={listBotConversations()} />;
}
