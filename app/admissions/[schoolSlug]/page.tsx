import { notFound } from "next/navigation";
import { getPublicSchool } from "@/lib/admissions-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { AdmissionsForm } from "./admissions-form";
import { AdmissionsHero } from "./admissions-hero";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ schoolSlug: string }> }) {
  const { schoolSlug } = await params;
  const school = getPublicSchool(schoolSlug);
  if (!school) return { title: "Admissions" };
  return {
    title: `Admissions ${school.academicYear} · ${school.name}`,
    description: `Apply online for admission to ${school.name}, ${school.city}. Fast, secure and paperless — application fee paid directly via Razorpay.`,
  };
}

export default async function PublicAdmissionsPage({ params }: { params: Promise<{ schoolSlug: string }> }) {
  if (!isFeatureEnabled("onlineAdmissions")) notFound();
  const { schoolSlug } = await params;
  const school = getPublicSchool(schoolSlug);
  if (!school) notFound();

  return (
    <div className="min-h-dvh bg-gradient-to-b from-background via-background to-secondary/20">
      <AdmissionsHero school={school} />
      <div className="container mx-auto px-4 pb-20">
        <AdmissionsForm school={school} />
      </div>
    </div>
  );
}
