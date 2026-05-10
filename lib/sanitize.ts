/**
 * Lightweight HTML sanitizer for rich-text inputs (notices, homework
 * descriptions). For now it strips all HTML tags — adequate because all our
 * inputs are plain-text or markdown-style. Switch to DOMPurify (server-side
 * via `isomorphic-dompurify`) when you wire a TipTap-style editor.
 *
 *   import DOMPurify from "isomorphic-dompurify";
 *   return DOMPurify.sanitize(input, { ALLOWED_TAGS: ALLOWED, ALLOWED_ATTR: ["href"] });
 */

const TAG_RE = /<\/?[^>]+(>|$)/g;
const ANGLE_RE = /[<>]/g;

export function sanitizeText(input: string, opts?: { maxLength?: number }): string {
  if (!input) return "";
  const stripped = input.replace(TAG_RE, "").replace(ANGLE_RE, "");
  // Trim collapsed whitespace but keep line breaks (parents read these).
  const cleaned = stripped
    .split(/\r?\n/)
    .map((l) => l.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return opts?.maxLength ? cleaned.slice(0, opts.maxLength) : cleaned;
}

const ALLOWED_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/svg+xml",
  "application/pdf",
]);
const MAX_BYTES = 5 * 1024 * 1024;

export interface FileValidationError {
  code: "TYPE" | "SIZE";
  message: string;
}

/** Validate a File against the upload whitelist. Returns null on success. */
export function validateUpload(file: { type: string; size: number; name: string }): FileValidationError | null {
  if (!ALLOWED_MIME.has(file.type)) {
    return { code: "TYPE", message: `${file.name} type not allowed (${file.type})` };
  }
  if (file.size > MAX_BYTES) {
    return { code: "SIZE", message: `${file.name} too large — max 5MB` };
  }
  // TODO(prod): integrate ClamAV or VirusTotal for actual virus scanning.
  return null;
}

export const UPLOAD_LIMITS = { ALLOWED_MIME, MAX_BYTES } as const;
