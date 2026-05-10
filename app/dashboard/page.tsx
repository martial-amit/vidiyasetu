import { redirect } from "next/navigation";
import { getCurrentUser, rolesHome } from "@/lib/auth";

/** Routes the user to the right role-specific home. */
export default async function DashboardIndex() {
  const user = await getCurrentUser();
  redirect(user ? rolesHome(user.role) : "/sign-in");
}
