import { redirect } from "next/navigation";

export default function FeesIndex() {
  // Daily-driver landing
  redirect("/dashboard/admin/fees/collection");
}
