import { listNotices } from "@/lib/notices-store";
import { ParentNoticesClient } from "./parent-notices-client";

export const metadata = { title: "Notices" };

export default async function ParentNoticesPage() {
  return <ParentNoticesClient initialNotices={listNotices({ audience: "PARENTS" })} />;
}
