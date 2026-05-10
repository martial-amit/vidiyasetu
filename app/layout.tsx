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
  openGraph: {
    title: "Saarthi — School chalana ab simple hai",
    description:
      "WhatsApp-easy school management software trusted by 200+ Indian schools.",
    type: "website",
  },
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
                <Toaster />
              </TooltipProvider>
            </QueryProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
