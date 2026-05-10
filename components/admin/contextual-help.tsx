"use client";

import * as React from "react";
import { HelpCircle } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface Props {
  title?: string;
  body: React.ReactNode;
  className?: string;
  size?: "sm" | "md";
}

/**
 * Inline ? icon → popover. Use next to complex feature labels.
 *   <ContextualHelp body="Late fee starts after the grace period." />
 */
export function ContextualHelp({ title, body, className, size = "sm" }: Props) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          aria-label="More info"
          className={cn(
            "inline-grid place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
            size === "sm" ? "size-4" : "size-5",
            className
          )}
        >
          <HelpCircle className={size === "sm" ? "size-3.5" : "size-4"} />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-72 text-sm" sideOffset={6}>
        {title && <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</div>}
        <div className="text-foreground/85">{body}</div>
      </PopoverContent>
    </Popover>
  );
}
