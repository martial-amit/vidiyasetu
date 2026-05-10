import { listMessages, classesForBroadcast, getCommSettings } from "@/app/actions/communications";
import { CommunicationsClient } from "./communications-client";

export const metadata = { title: "Communications" };

export default async function CommunicationsPage() {
  const [messages, classes, settings] = await Promise.all([
    listMessages({ limit: 80 }),
    classesForBroadcast(),
    getCommSettings(),
  ]);
  return <CommunicationsClient initialMessages={messages} classes={classes} initialSettings={settings} />;
}
