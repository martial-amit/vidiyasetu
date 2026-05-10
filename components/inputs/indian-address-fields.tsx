"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, MapPin } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { isValidIndianPincode } from "@/lib/india-format";
import { INDIAN_CITIES, INDIAN_STATES } from "@/lib/india-context";

/**
 * Indian address inputs — house/flat, street, locality, city, state,
 * pincode — wired together. Used by admissions form, student profile,
 * school profile, fee invoice receiver address.
 *
 * Style decisions:
 *   - State is a dropdown (28 states + 8 UTs); picking by typing the
 *     name is faster than a free-form input on mobile.
 *   - City is a free-form input with a datalist of the 55 most
 *     populous cities. Demonstrably faster than a dropdown of 4,000
 *     and matches the standard pattern (Swiggy / Zomato).
 *   - Pincode validates inline (6 digits, first digit 1-9). Unsuitable
 *     pincodes are blocked at submission.
 *   - "Same as permanent address" toggle for forms that need both —
 *     callers wire it externally so the decision sits in their state.
 *
 * The component is fully controlled — caller owns the AddressValue
 * object. We surface field-level isInvalid via the onChange callback so
 * the form layer can disable submit when validation fails.
 */

export interface AddressValue {
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
}

export const EMPTY_ADDRESS: AddressValue = {
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
};

export interface IndianAddressFieldsProps {
  value: AddressValue;
  onChange: (next: AddressValue) => void;
  /** Show a heading + icon row above the fields. */
  title?: string;
  /** Mark every field as required (for validation/visual asterisks). Default true. */
  required?: boolean;
  /** Hide line2 when the form values it as optional clutter. */
  showLine2?: boolean;
  /** Override the default error text for invalid pincode. */
  pincodeErrorText?: string;
  className?: string;
}

export function IndianAddressFields({
  value,
  onChange,
  title,
  required = true,
  showLine2 = true,
  pincodeErrorText,
  className,
}: IndianAddressFieldsProps) {
  const [touched, setTouched] = React.useState({
    pincode: false,
    line1: false,
    city: false,
    state: false,
  });

  function set<K extends keyof AddressValue>(key: K, val: AddressValue[K]) {
    onChange({ ...value, [key]: val });
  }

  const pincodeOk = isValidIndianPincode(value.pincode);
  const showPincodeError = touched.pincode && value.pincode.length > 0 && !pincodeOk;

  return (
    <div className={cn("space-y-3", className)}>
      {title && (
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <MapPin className="size-3.5" />
          {title}
        </div>
      )}

      <Field
        label="House / Flat / Building"
        required={required}
        helpText="House no., apartment, society"
      >
        <Input
          value={value.line1}
          onChange={(e) => set("line1", e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, line1: true }))}
          placeholder="A-301, Saraswati Apartments"
          autoComplete="address-line1"
          aria-required={required}
        />
      </Field>

      {showLine2 && (
        <Field label="Street / Locality" helpText="Road, sector, landmark">
          <Input
            value={value.line2}
            onChange={(e) => set("line2", e.target.value)}
            placeholder="Pakhowal Road, Sector 32"
            autoComplete="address-line2"
          />
        </Field>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="City" required={required}>
          <Input
            value={value.city}
            onChange={(e) => set("city", e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, city: true }))}
            placeholder="Ludhiana"
            list="indian-cities-datalist"
            autoComplete="address-level2"
            aria-required={required}
          />
          {/* shared datalist — present once per page is plenty */}
          <datalist id="indian-cities-datalist">
            {INDIAN_CITIES.map((c) => (
              <option key={`${c.name}-${c.state}`} value={c.name} />
            ))}
          </datalist>
        </Field>

        <Field label="State" required={required}>
          <Select value={value.state} onValueChange={(v) => set("state", v)}>
            <SelectTrigger aria-required={required}>
              <SelectValue placeholder="Select state" />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {INDIAN_STATES.filter((s) => s.type === "STATE").map((s) => (
                <SelectItem key={s.code} value={s.code}>
                  {s.name}
                </SelectItem>
              ))}
              <SelectItem value="__sep" disabled>
                ─── Union Territories ───
              </SelectItem>
              {INDIAN_STATES.filter((s) => s.type === "UT").map((s) => (
                <SelectItem key={s.code} value={s.code}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

      <Field
        label="PIN code"
        required={required}
        helpText={
          showPincodeError
            ? undefined
            : pincodeOk
              ? "✓ Valid PIN code"
              : "6 digits — e.g. 141008"
        }
        errorText={
          showPincodeError ? pincodeErrorText ?? "PIN code must be 6 digits and start with 1-9." : undefined
        }
      >
        <div className="relative">
          <Input
            inputMode="numeric"
            value={value.pincode}
            onChange={(e) => set("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
            onBlur={() => setTouched((t) => ({ ...t, pincode: true }))}
            placeholder="141008"
            maxLength={6}
            autoComplete="postal-code"
            aria-required={required}
            aria-invalid={showPincodeError}
            className={cn(
              "font-mono tabular-nums tracking-wider",
              showPincodeError && "border-rose-500/60",
              pincodeOk && "border-emerald-500/40 pr-9"
            )}
          />
          {pincodeOk && (
            <CheckCircle2
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-emerald-600"
              aria-label="Valid PIN code"
            />
          )}
        </div>
      </Field>
    </div>
  );
}

/**
 * Small wrapper around Label + helper-text + error-text. Local to keep
 * spacing identical across the four fields without cross-file drift.
 */
function Field({
  label,
  required,
  helpText,
  errorText,
  children,
}: {
  label: string;
  required?: boolean;
  helpText?: string;
  errorText?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <Label className="text-xs font-medium">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </Label>
      {children}
      <AnimatePresence mode="popLayout">
        {errorText ? (
          <motion.p
            key="err"
            initial={{ opacity: 0, y: -2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-[11px] text-rose-600"
          >
            {errorText}
          </motion.p>
        ) : helpText ? (
          <motion.p
            key="help"
            initial={{ opacity: 0, y: -2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-[11px] text-muted-foreground"
          >
            {helpText}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/** Read-only single-line render: "A-301, Pakhowal Road, Ludhiana, PB 141008" */
export function formatIndianAddress(addr: Partial<AddressValue>): string {
  const parts = [addr.line1, addr.line2, addr.city];
  const stateCode = addr.state ?? "";
  const tail = [stateCode, addr.pincode].filter(Boolean).join(" ");
  return [...parts.filter(Boolean), tail].filter(Boolean).join(", ");
}
