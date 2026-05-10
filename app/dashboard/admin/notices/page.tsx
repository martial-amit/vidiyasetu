import { listNotices } from "@/lib/notices-store";
import { listClasses } from "@/lib/mock-store";
import { AdminNoticesClient } from "./admin-notices-client";

export const metadata = { title: "Notices · Admin" };

export default async function AdminNoticesPage() {
  return (
    <AdminNoticesClient
      initialNotices={listNotices()}
      classes={listClasses().map((c) => ({ id: c.id, name: c.name }))}
    />
  );
}
