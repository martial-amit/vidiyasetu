import type { MetadataRoute } from "next";

/**
 * PWA manifest. The PNG sizes below cover Android (72/96/128/144/192/512),
 * iOS Safari (152/180), and the maskable variant Android requires for
 * adaptive home-screen icons. Drop matching files in /public/icons/
 * when the brand art is final; until then Next.js falls back to the
 * /icon.svg vector at any size.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vidiya Setu · School OS",
    short_name: "Vidiya Setu",
    description: "Attendance, fees, homework, results — sab WhatsApp jitna easy.",
    id: "/",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2563EB",
    orientation: "portrait-primary",
    icons: [
      // Vector fallback covers every density.
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      // PNG ladder for Android home-screen + iOS Safari + maskable.
      { src: "/icons/icon-72.png", sizes: "72x72", type: "image/png" },
      { src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" },
      { src: "/icons/icon-128.png", sizes: "128x128", type: "image/png" },
      { src: "/icons/icon-144.png", sizes: "144x144", type: "image/png" },
      { src: "/icons/icon-152.png", sizes: "152x152", type: "image/png" },
      { src: "/icons/icon-180.png", sizes: "180x180", type: "image/png" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-384.png", sizes: "384x384", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    categories: ["education", "productivity", "utilities"],
    lang: "en-IN",
    dir: "ltr",
    prefer_related_applications: false,
    shortcuts: [
      {
        name: "Mark attendance",
        short_name: "Attendance",
        description: "Mark today's class attendance",
        url: "/dashboard/teacher/attendance",
        icons: [{ src: "/icon.svg", sizes: "any" }],
      },
      {
        name: "Collect fees",
        short_name: "Fees",
        description: "Open the fee-collection drawer",
        url: "/dashboard/admin/fees/collection",
        icons: [{ src: "/icon.svg", sizes: "any" }],
      },
      {
        name: "View notices",
        short_name: "Notices",
        description: "Latest school notices for parents",
        url: "/dashboard/parent/notices",
        icons: [{ src: "/icon.svg", sizes: "any" }],
      },
    ],
  };
}
