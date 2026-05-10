/**
 * Vidiya Setu design tokens — single source of truth for non-Tailwind contexts
 * (charts, PDFs, programmatic styles). Tailwind reads colors from CSS vars in
 * globals.css; keep these in sync.
 */

export const colors = {
  primary: "#2563EB",
  primaryDark: "#1D4ED8",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  ink: "#0F172A",
  muted: "#64748B",
  border: "#E2E8F0",
  surface: "#FFFFFF",
  surfaceMuted: "#F8FAFC",
} as const;

export const accent = {
  blue: "#2563EB",
  violet: "#8B5CF6",
  emerald: "#10B981",
  amber: "#F59E0B",
  rose: "#F43F5E",
  cyan: "#06B6D4",
} as const;

export const spacing = {
  px: 1,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 24,
  xl: 32,
  "2xl": 48,
  "3xl": 64,
} as const;

export const radius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

export const shadows = {
  sm: "0 1px 2px 0 rgb(0 0 0 / 0.04), 0 1px 3px 0 rgb(0 0 0 / 0.06)",
  md: "0 2px 8px -1px rgb(0 0 0 / 0.06), 0 4px 16px -2px rgb(0 0 0 / 0.04)",
  lg: "0 8px 32px -4px rgb(0 0 0 / 0.08), 0 16px 48px -8px rgb(0 0 0 / 0.06)",
  glow: "0 0 0 1px rgb(37 99 235 / 0.1), 0 8px 32px -4px rgb(37 99 235 / 0.18)",
} as const;

export const easing = {
  out: [0.16, 1, 0.3, 1] as const, // power4.out feel
  inOut: [0.65, 0, 0.35, 1] as const,
  spring: { type: "spring" as const, stiffness: 260, damping: 24 },
  springSoft: { type: "spring" as const, stiffness: 140, damping: 20 },
} as const;

export const durations = {
  fast: 0.18,
  base: 0.32,
  slow: 0.6,
} as const;

export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

export type DesignTokens = {
  colors: typeof colors;
  accent: typeof accent;
  spacing: typeof spacing;
  radius: typeof radius;
  shadows: typeof shadows;
};
