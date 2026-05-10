import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isDemoUser } from "@/lib/demo";
import { getCurrentOrganisation, getCurrentCampus } from "@/lib/org/server";
import { OrganisationProvider } from "@/components/providers/organisation-provider";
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

  const org = await getCurrentOrganisation();
  const campus = await getCurrentCampus();

  // Show demo banner when the *organisation* is a demo, OR the legacy
  // demo-user check matches (kept until full migration).
  const showDemoBanner = org.isDemo || isDemoUser(user);

  const headerName = org.campuses.length > 1 ? `${org.name} · ${campus.name}` : `${org.name}, ${campus.city}`;

  return (
    <OrganisationProvider org={org} initialCampusId={campus.id}>
      <CommandPaletteProvider role={role}>
        <div className="flex min-h-dvh flex-col bg-background">
          <DemoBanner show={showDemoBanner} orgName={`${org.name} · ${campus.city}`} />
          <div className="flex flex-1">
            <Sidebar
              role={role}
              schoolName={headerName}
              schoolLogo={org.logoUrl ?? null}
              primaryColor={org.primaryColor}
            />

            <div className="flex min-w-0 flex-1 flex-col">
              <Topbar
                user={user}
                role={role}
                schoolName={headerName}
                schoolLogo={org.logoUrl ?? null}
                primaryColor={org.primaryColor}
              />
              <main className="flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-10 md:pt-8 lg:px-10">
                {children}
              </main>
            </div>

            <BottomNav role={role} />
          </div>
        </div>
      </CommandPaletteProvider>
    </OrganisationProvider>
  );
}
