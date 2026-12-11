import { LandingNav } from "@/components/landing/nav";
import { Hero } from "@/components/landing/hero";
import { FeaturesBento } from "@/components/landing/features-bento";
import { CompareSection } from "@/components/landing/compare";
import { Pricing } from "@/components/landing/pricing";
import { Testimonials } from "@/components/landing/testimonials";
import { DemoCta } from "@/components/landing/demo-cta";
import { Footer } from "@/components/landing/footer";
import { LiveLanding } from "@/components/workspace/landing";
import { usesSupabaseAuth } from "@/lib/live-config";

export default function HomePage() {
  if (usesSupabaseAuth()) return <LiveLanding />;
  return (
    <main className="relative">
      <LandingNav />
      <Hero />
      <FeaturesBento />
      <CompareSection />
      <Pricing />
      <Testimonials />
      <DemoCta />
      <Footer />
    </main>
  );
}
