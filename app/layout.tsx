import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Inter, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PageTransition } from "@/components/animations";
import { AuthProvider } from "@/components/providers/auth-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import { LanguageProvider } from "@/components/providers/language-provider";
import { LocaleProvider } from "@/lib/i18n/locale-context";
import { HelpFab } from "@/components/shared/help-fab";
import { OfflineBanner } from "@/components/shared/offline-banner";
import { ServiceWorkerRegistrar } from "@/components/shared/sw-registrar";
import { getServerLang } from "@/lib/i18n-server";
import { translate } from "@/lib/i18n";
import { usesSupabaseAuth } from "@/lib/live-config";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-devanagari",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  if (usesSupabaseAuth()) {
    return {
      title: { default: "SMS — School Fees and Reporting Management System", template: "%s · SMS" },
      applicationName: "SMS",
      description: "SMS is the School Fees and Reporting Management System for managing classes, student records and fee payments.",
      metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
    };
  }
  const lang = await getServerLang();
  const title = translate(
    lang,
    "Vidiya Setu — School management made simple",
    "Vidiya Setu — School chalana ab simple hai"
  );
  const description = translate(
    lang,
    "Attendance, fees, homework, results — all in one place, as easy as WhatsApp. India's most loved school management software for tier-2/3 schools.",
    "Attendance, fees, homework, results — sab ek jagah, bilkul WhatsApp jitna easy. India's most loved school management software for tier-2/3 schools."
  );
  const ogDescription = translate(
    lang,
    "WhatsApp-easy school management software trusted by 200+ Indian schools.",
    "WhatsApp-easy school management software trusted by 200+ Indian schools."
  );

  return {
    title: { default: title, template: "%s · Vidiya Setu" },
    description,
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
    applicationName: "Vidiya Setu",
    authors: [{ name: "Vidiya Setu Technologies" }],
    keywords: [
      "school management software India",
      "ERP for schools",
      "attendance app",
      "fees collection",
      "WhatsApp school",
      "CBSE school software",
      "ICSE",
      "tier 2 school SaaS",
    ],
    openGraph: {
      title,
      description: ogDescription,
      type: "website",
      url: "/",
      siteName: "Vidiya Setu",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Vidiya Setu" }],
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: "WhatsApp-easy school management for Indian schools.",
      images: ["/opengraph-image"],
    },
    alternates: { canonical: "/" },
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const live = usesSupabaseAuth();
  const lang = live ? "en" : await getServerLang();
  const preference = live ? (await cookies()).get("vidiyasetu-theme")?.value : undefined;
  const theme = live ? (preference === "light" ? "light" : "dark") : "system";
  return (
    <html lang={lang === "hi-en" ? "hi-Latn-IN" : "en-IN"} className={theme === "dark" ? "dark" : undefined} suppressHydrationWarning>
      <body className={`${inter.variable} ${devanagari.variable} font-sans`}>
        <AuthProvider>
          <ThemeProvider defaultTheme={theme}>
            <LanguageProvider initial={lang}>
              <LocaleProvider>
                <QueryProvider>
                  <TooltipProvider delayDuration={120}>
                    {live ? children : (
                      <>
                        <OfflineBanner />
                        <PageTransition>{children}</PageTransition>
                        <HelpFab />
                        <Toaster />
                        <ServiceWorkerRegistrar />
                      </>
                    )}
                  </TooltipProvider>
                </QueryProvider>
              </LocaleProvider>
            </LanguageProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
