import type { Metadata } from "next";
import { Inter, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CustomCursor } from "@/components/shared/custom-cursor";
import { PageTransition } from "@/components/animations";
import { AuthProvider } from "@/components/providers/auth-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import { HelpFab } from "@/components/shared/help-fab";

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

export const metadata: Metadata = {
  title: {
    default: "Saarthi — School chalana ab simple hai",
    template: "%s · Saarthi",
  },
  description:
    "Attendance, fees, homework, results — sab ek jagah, bilkul WhatsApp jitna easy. India's most loved school management software for tier-2/3 schools.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ),
  applicationName: "Saarthi",
  authors: [{ name: "Saarthi Technologies" }],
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
    title: "Saarthi — School chalana ab simple hai",
    description:
      "WhatsApp-easy school management software trusted by 200+ Indian schools.",
    type: "website",
    url: "/",
    siteName: "Saarthi",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Saarthi" }],
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Saarthi — School chalana ab simple hai",
    description: "WhatsApp-easy school management for Indian schools.",
    images: ["/opengraph-image"],
  },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${devanagari.variable} font-sans`}>
        <AuthProvider>
          <ThemeProvider>
            <QueryProvider>
              <TooltipProvider delayDuration={120}>
                <CustomCursor />
                <PageTransition>{children}</PageTransition>
                <HelpFab />
                <Toaster />
              </TooltipProvider>
            </QueryProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
