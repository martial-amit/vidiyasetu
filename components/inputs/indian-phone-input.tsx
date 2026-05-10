"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { isValidIndianPhone, normaliseIndianPhone, phoneLinks } from "@/lib/india-format";

/**
 * Indian phone input with locked +91 prefix, live validation, and
 * built-in click-to-call / WhatsApp action chips when the number is
 * valid. Modelled after how PhonePe and Khatabook handle phone fields:
 *
 *   [+91] [98765 43210]                ✅
 *         └── strips non-digits as you type, formats on blur
 *
 * Validation runs only after the user has interacted with the field
 * (touched state) — typing 5 digits shouldn't show a red error mid-flow.
 *
 * Pass `actions={false}` to suppress the call/WhatsApp chips (useful
 * inside a form drawer where they'd compete for tap area).
 */

export interface IndianPhoneInputProps {
  value: string;
  onChange: (next: string) => void;
  /** Visible label above the input. Optional — caller may render its own. */
  label?: string;
  /** Visible helper text below the field (e.g. "Used for fee receipts"). */
  helpText?: string;
  /** Override the default error string when validation fails. */
  errorText?: string;
  /** Mark the field as required for screen-reader semantics. */
  required?: boolean;
  /** Render the call + WhatsApp chips when the number is valid. Default true. */
  actions?: boolean;
  /** Disable the input. Action chips remain interactive when value is valid. */
  disabled?: boolean;
  /** Auto-focus on mount (drawers love this). */
  autoFocus?: boolean;
  /** Optional className applied to the outer wrapper. */
  className?: string;
  id?: string;
}

export function IndianPhoneInput({
  value,
  onChange,
  label = "Phone (WhatsApp)",
  helpText,
  errorText,
  required,
  actions = true,
  disabled,
  autoFocus,
  className,
  id,
}: IndianPhoneInputProps) {
  const [touched, setTouched] = React.useState(false);
  const fieldId = React.useId();
  const inputId = id ?? `phone-${fieldId}`;
  const helpId = `${inputId}-help`;

  // Display: insert a thin space after the 5th digit so 9876543210
  // reads as 98765 43210 — same convention as Truecaller and Paytm.
  const displayValue = React.useMemo(() => {
    const digits = value.replace(/\D/g, "").slice(0, 10);
    if (digits.length <= 5) return digits;
    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  }, [value]);

  const isValid = isValidIndianPhone(value);
  const showError = touched && value.length > 0 && !isValid;

  function handleChange(raw: string) {
    // Strip non-digits + clamp to 10 — input is always the canonical
    // 10-digit form so callers never see "+91 " creeping in.
    const ten = raw.replace(/\D/g, "").slice(0, 10);
    onChange(ten);
  }

  const links = isValid ? phoneLinks(value) : { tel: null, whatsapp: null };

  // First-digit hint — Indian mobiles always start with 6/7/8/9. Show a
  // tiny prompt when the user types a 0/1/2/3/4/5 first.
  const firstDigit = value[0];
  const firstDigitWrong = firstDigit && !"6789".includes(firstDigit);

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <Label htmlFor={inputId} className="text-xs font-medium">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </Label>
      )}
      <div className="relative">
        <div
          className={cn(
            "flex h-11 items-stretch overflow-hidden rounded-md border bg-background ring-offset-background transition-all",
            "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1",
            showError && "border-rose-500/60 focus-within:ring-rose-500/40",
            isValid && "border-emerald-500/40",
            disabled && "opacity-60"
          )}
        >
          <span
            className="inline-flex select-none items-center gap-1 border-r bg-secondary/40 px-3 text-sm font-medium tabular-nums text-muted-foreground"
            aria-hidden="true"
          >
            <Phone className="size-3.5" />
            +91
          </span>
          <Input
            id={inputId}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="98765 43210"
            value={displayValue}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={() => setTouched(true)}
            disabled={disabled}
            autoFocus={autoFocus}
            aria-required={required}
            aria-invalid={showError}
            aria-describedby={helpText || showError ? helpId : undefined}
            className={cn(
              "h-full flex-1 rounded-none border-0 px-3 font-mono tabular-nums shadow-none focus-visible:ring-0",
              "tracking-wide"
            )}
            maxLength={11} // 5 + space + 5
          />
          {isValid && actions && (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, x: 4 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1 border-l bg-secondary/30 px-2"
              >
                <CheckCircle2 className="size-4 text-emerald-600" aria-label="Valid number" />
                {links.tel && (
                  <a
                    href={links.tel}
                    className="grid size-7 place-items-center rounded-md text-blue-600 hover:bg-blue-500/10"
                    aria-label="Call"
                    title="Call"
                  >
                    <Phone className="size-3.5" />
                  </a>
                )}
                {links.whatsapp && (
                  <a
                    href={links.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="grid size-7 place-items-center rounded-md text-green-600 hover:bg-green-500/10"
                    aria-label="Open WhatsApp"
                    title="WhatsApp"
                  >
                    <MessageCircle className="size-3.5" />
                  </a>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
      <AnimatePresence mode="popLayout">
        {showError ? (
          <motion.p
            key="err"
            initial={{ opacity: 0, y: -2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            id={helpId}
            className="text-[11px] text-rose-600"
          >
            {errorText ??
              (firstDigitWrong
                ? "Indian mobile numbers start with 6, 7, 8, or 9."
                : "Please enter a 10-digit Indian mobile number.")}
          </motion.p>
        ) : helpText ? (
          <motion.p
            key="help"
            initial={{ opacity: 0, y: -2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            id={helpId}
            className="text-[11px] text-muted-foreground"
          >
            {helpText}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/**
 * Read-only display variant — same visual treatment as the input but
 * non-interactive, for places where the phone is shown next to a
 * student name. Always renders the call + WhatsApp chips when valid.
 */
export function IndianPhoneDisplay({ phone, className }: { phone: string; className?: string }) {
  const ten = normaliseIndianPhone(phone);
  if (!ten) {
    return <span className={cn("text-xs text-muted-foreground", className)}>No phone</span>;
  }
  const links = phoneLinks(ten);
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs", className)}>
      <span className="font-mono tabular-nums">+91 {ten.slice(0, 5)} {ten.slice(5)}</span>
      {links.tel && (
        <a
          href={links.tel}
          className="grid size-6 place-items-center rounded-md text-blue-600 hover:bg-blue-500/10"
          aria-label="Call"
          title="Call"
        >
          <Phone className="size-3" />
        </a>
      )}
      {links.whatsapp && (
        <a
          href={links.whatsapp}
          target="_blank"
          rel="noreferrer"
          className="grid size-6 place-items-center rounded-md text-green-600 hover:bg-green-500/10"
          aria-label="Open WhatsApp"
          title="WhatsApp"
        >
          <MessageCircle className="size-3" />
        </a>
      )}
    </span>
  );
}
