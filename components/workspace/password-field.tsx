"use client";

import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { field } from "./ui";

export function PasswordField({
  label = "Password",
  name = "password",
  autoComplete = "current-password",
}: {
  label?: string;
  name?: string;
  autoComplete?: "current-password" | "new-password";
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const action = (visible ? "Hide " : "Show ") + label.toLowerCase();

  return <div className="grid gap-1.5 text-sm font-medium">
    <label htmlFor={id}>{label}</label>
    <div className="relative">
      <input id={id} className={field + " pe-[5.25rem]"} name={name}
        type={visible ? "text" : "password"} autoComplete={autoComplete}
        minLength={autoComplete === "new-password" ? 12 : undefined}
        maxLength={autoComplete === "new-password" ? 128 : 256} required />
      <button type="button" onClick={() => setVisible(!visible)} aria-label={action}
        className="absolute inset-y-1 end-1 inline-flex min-w-16 items-center justify-center gap-1 rounded-md px-2 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {visible ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  </div>;
}
