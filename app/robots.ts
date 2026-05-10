import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://vidiyasetu.school";
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/dashboard/", "/sign-in", "/sign-up", "/onboarding", "/api/"] },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
