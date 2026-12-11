import dynamic from "next/dynamic";
import Link from "next/link";
import { features } from "@/lib/config";
import { AuthShell } from "@/components/auth/auth-shell";
import { DemoSignInForm } from "@/components/auth/demo-sign-in-form";
import { LiveSignUp } from "@/components/workspace/sign-in";
import { usesSupabaseAuth } from "@/lib/live-config";

const ClerkSignUp = dynamic(() => import("@clerk/nextjs").then((m) => m.SignUp), {
  ssr: true,
  loading: () => <div className="h-72 rounded-xl border bg-secondary/40" />,
});

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (usesSupabaseAuth()) return <LiveSignUp notice={(await searchParams).notice} />;
  return (
    <AuthShell
      title="Apna school setup karein"
      subtitle="3 minute me account banayein, fir guided tour ke saath aapka dashboard ready ho jayega."
      switcher={
        <>
          Pehle se account hai?{" "}
          <Link href="/sign-in" className="font-medium text-primary underline-offset-2 hover:underline">
            Sign in karein
          </Link>
        </>
      }
    >
      {features.clerk ? <ClerkSignUp /> : <DemoSignInForm mode="signup" />}
    </AuthShell>
  );
}
