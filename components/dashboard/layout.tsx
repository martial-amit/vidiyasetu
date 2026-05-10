import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isDemoUser } from "@/lib/demo";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { BottomNav } from "./bottom-nav";
import { CommandPaletteProvider } from "./command-palette";
import { DemoBanner } from "@/components/admin/demo-banner";
import type { NavRole } from "./nav-config";

interface DashboardLayoutProps {
  role: NavRole;
  children: React.ReactNode;
}

/**
 * Server component shell. Pulls user from auth, then composes the client
 * navigation (sidebar / topbar / bottom nav / command palette).
 */
export async function DashboardLayout({ role, children }: DashboardLayoutProps) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  // TODO(prod): fetch school via getSchoolId() and Prisma; demo defaults below
  const school = {
    name: "DAV Public School, Ludhiana",
    logo: null as string | null,
    primaryColor: "#2563EB",
  };

  const showDemoBanner = isDemoUser(user);

  return (
    <CommandPaletteProvider role={role}>
      <div className="flex min-h-dvh flex-col bg-background">
        <DemoBanner show={showDemoBanner} />
        <div className="flex flex-1">
          <Sidebar
            role={role}
            schoolName={school.name}
            schoolLogo={school.logo}
            primaryColor={school.primaryColor}
          />

          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar
              user={user}
              role={role}
              schoolName={school.name}
              schoolLogo={school.logo}
              primaryColor={school.primaryColor}
            />
            <main className="flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-10 md:pt-8 lg:px-10">
              {children}
            </main>
          </div>

          <BottomNav role={role} />
        </div>
      </div>
    </CommandPaletteProvider>
  );
}
