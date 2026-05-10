"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Camera, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AvatarUploadProps {
  value?: string;
  onChange: (dataUrl: string | undefined) => void;
  initials?: string;
  /** Tailwind size class, e.g. 'size-24' */
  size?: string;
  primaryColor?: string;
  hint?: string;
}

const MAX_BYTES = 2 * 1024 * 1024;

export function AvatarUpload({
  value,
  onChange,
  initials,
  size = "size-24",
  primaryColor = "#2563EB",
  hint = "Drag & drop ya click karein · Max 2MB",
}: AvatarUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [drag, setDrag] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const onFiles = (file?: File) => {
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      setError("Sirf image upload karein");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Bahut bada hai — 2MB max");
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex items-center gap-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          onFiles(e.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
        className={cn(
          "group relative grid shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full border-2 border-dashed transition-colors",
          size,
          drag ? "border-primary bg-primary/5" : "border-border bg-secondary/40 hover:border-primary/40 hover:bg-primary/5"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
          className="hidden"
          onChange={(e) => onFiles(e.target.files?.[0])}
        />
        {value ? (
          <motion.img
            key={value}
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            src={value}
            alt=""
            className="h-full w-full rounded-full object-cover"
          />
        ) : initials ? (
          <span
            className="flex h-full w-full items-center justify-center text-2xl font-semibold text-white"
            style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)` }}
          >
            {initials}
          </span>
        ) : (
          <Camera className="size-6 text-muted-foreground transition-colors group-hover:text-primary" />
        )}
        {/* Hover tint */}
        <span className="absolute inset-0 grid place-items-center rounded-full bg-foreground/0 text-white opacity-0 transition-all group-hover:bg-foreground/35 group-hover:opacity-100">
          <Camera className="size-5" />
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
            <Camera className="size-3.5" /> {value ? "Change" : "Upload photo"}
          </Button>
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={() => onChange(undefined)}
            >
              <Trash2 className="size-3.5" /> Remove
            </Button>
          )}
        </div>
        <p className={cn("mt-1.5 text-xs", error ? "text-destructive" : "text-muted-foreground")}>
          {error ?? hint}
        </p>
      </div>
    </div>
  );
}
