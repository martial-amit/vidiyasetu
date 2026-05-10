import { cn } from "@/lib/utils";

/**
 * Vidiya Setu brand mark — a stylised suspension bridge ("setu") with a
 * single spark above (knowledge / vidiya). Renders as a 24×24 inline SVG
 * using currentColor, so it can sit on a coloured tile (most common usage)
 * or stand alone in any tone.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={cn("size-4", className)}
    >
      <circle cx="12" cy="5.2" r="1.2" fill="currentColor" />
      <path
        d="M3.5 14 Q12 7 20.5 14"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line x1="7.5" y1="11.5" x2="7.5" y2="18" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.7" />
      <line x1="12" y1="9" x2="12" y2="18" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="16.5" y1="11.5" x2="16.5" y2="18" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.7" />
      <line x1="2.5" y1="18" x2="21.5" y2="18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Mark inside a gradient tile — the canonical "app icon" treatment used in
 * navs, auth shells and onboarding chrome. Tile size + corner radius are
 * controlled via `tileClassName`.
 */
export function BrandTile({
  className,
  tileClassName,
}: {
  className?: string;
  tileClassName?: string;
}) {
  return (
    <span
      className={cn(
        "grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-primary to-blue-700 text-white shadow-glow",
        tileClassName
      )}
    >
      <BrandMark className={cn("size-4", className)} />
    </span>
  );
}

/**
 * Tile + wordmark, horizontally aligned. Use in nav and footer.
 */
export function BrandLogo({
  className,
  textClassName,
  tileClassName,
}: {
  className?: string;
  textClassName?: string;
  tileClassName?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <BrandTile tileClassName={tileClassName} />
      <span className={cn("text-base font-semibold tracking-tight", textClassName)}>
        Vidiya Setu
      </span>
    </span>
  );
}
