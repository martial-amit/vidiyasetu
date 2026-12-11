import dynamic from "next/dynamic";
import Link from "next/link";
import { features } from "@/lib/config";
import { AuthShell } from "@/components/auth/auth-shell";
import { DemoSignInForm } from "@/components/auth/demo-sign-in-form";
import { LiveSignIn } from "@/components/workspace/sign-in";
import { usesSupabaseAuth } from "@/lib/live-config";

const ClerkSignIn = dynamic(() => import("@clerk/nextjs").then((m) => m.SignIn), {
  ssr: true,
  loading: () => <div className="h-72 rounded-xl border bg-secondary/40" />,
});

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ notice?: string; method?: string }> }) {
  if (usesSupabaseAuth()) return <LiveSignIn {...(await searchParams)} />;
  return (
    <AuthShell
      title="Wapas aapka swagat hai 🙏"
      subtitle="Apne school dashboard pe sign in karein. Phone (OTP) ya email — jo behatar lage."
      switcher={
        <>
          Naye yahan?{" "}
          <Link href="/sign-up" className="font-medium text-primary underline-offset-2 hover:underline">
            Free account banayein
          </Link>
        </>
      }
    >
      {features.clerk ? <ClerkSignIn /> : <DemoSignInForm mode="signin" />}
    </AuthShell>
  );
}
