"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Loader2, Phone, Mail, ArrowRight, ShieldCheck, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { toast } from "@/components/ui/toast";

type Mode = "signin" | "signup";

interface Props {
  mode: Mode;
}

const phoneSchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, "10-digit Indian mobile chahiye"),
});
const otpSchema = z.object({
  otp: z.string().length(6, "6-digit OTP daaliye").regex(/^\d{6}$/, "Sirf numbers"),
});
const emailSchema = z.object({
  email: z.string().email("Sahi email daaliye"),
  password: z.string().min(8, "Min 8 characters"),
});

type Step = "phone" | "otp" | "success";

/**
 * Demo auth form — used when Clerk keys aren't configured. UX mirrors what the
 * real Clerk flow will look like, so signing into Clerk later is a drop-in
 * replacement.
 */
export function DemoSignInForm({ mode }: Props) {
  const router = useRouter();
  const [step, setStep] = React.useState<Step>("phone");
  const [identifier, setIdentifier] = React.useState<string>("");
  const [method, setMethod] = React.useState<"phone" | "email">("phone");

  const phoneForm = useForm({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: "" },
  });
  const emailForm = useForm({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "", password: "" },
  });
  const otpForm = useForm({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
  });

  async function submitPhone(values: { phone: string }) {
    await new Promise((r) => setTimeout(r, 700));
    setIdentifier(`+91 ${values.phone.slice(0, 5)} ${values.phone.slice(5)}`);
    setStep("otp");
    toast.success("OTP bhej diya", {
      description: `Demo mode: koi bhi 6-digit code use kar sakte hain.`,
    });
  }
  async function submitEmail(values: { email: string; password: string }) {
    await new Promise((r) => setTimeout(r, 800));
    setIdentifier(values.email);
    setStep("success");
    setTimeout(() => router.push(mode === "signup" ? "/onboarding" : "/dashboard"), 900);
  }
  async function submitOtp() {
    await new Promise((r) => setTimeout(r, 800));
    setStep("success");
    setTimeout(() => router.push(mode === "signup" ? "/onboarding" : "/dashboard"), 900);
  }

  return (
    <div>
      {/* Method tabs */}
      {step === "phone" && (
        <div className="mb-5 inline-flex rounded-full border bg-secondary/60 p-1 text-sm">
          {(
            [
              { v: "phone", icon: <Phone className="size-3.5" />, label: "Phone (OTP)" },
              { v: "email", icon: <Mail className="size-3.5" />, label: "Email" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.v}
              onClick={() => setMethod(opt.v)}
              aria-pressed={method === opt.v}
              className="relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium transition-colors"
            >
              {method === opt.v && (
                <motion.span
                  layoutId="auth-method-pill"
                  transition={{ type: "spring", stiffness: 320, damping: 28 }}
                  className="absolute inset-0 -z-10 rounded-full bg-background shadow-soft-sm"
                />
              )}
              <span className={method === opt.v ? "text-foreground" : "text-muted-foreground"}>
                {opt.icon}
              </span>
              <span className={method === opt.v ? "" : "text-muted-foreground"}>{opt.label}</span>
            </button>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === "phone" && method === "phone" && (
          <FormCard key="phone">
            <Form {...phoneForm}>
              <form onSubmit={phoneForm.handleSubmit(submitPhone)} className="space-y-4">
                <FormField
                  control={phoneForm.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mobile number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
                            +91
                          </span>
                          <Input
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            maxLength={10}
                            placeholder="98765 43210"
                            className="pl-12"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormDescription>Hum aapko 6-digit OTP bhejenge.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <SubmitButton
                  pending={phoneForm.formState.isSubmitting}
                  pendingLabel="OTP bhej rahe hain..."
                >
                  Send OTP <ArrowRight className="size-4" />
                </SubmitButton>
              </form>
            </Form>
          </FormCard>
        )}

        {step === "phone" && method === "email" && (
          <FormCard key="email">
            <Form {...emailForm}>
              <form onSubmit={emailForm.handleSubmit(submitEmail)} className="space-y-4">
                <FormField
                  control={emailForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" autoComplete="email" placeholder="aap@school.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={emailForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          autoComplete={mode === "signup" ? "new-password" : "current-password"}
                          placeholder="••••••••"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <SubmitButton
                  pending={emailForm.formState.isSubmitting}
                  pendingLabel={mode === "signup" ? "Account banaa rahe hain..." : "Sign in kar rahe hain..."}
                >
                  {mode === "signup" ? "Create account" : "Sign in"} <ArrowRight className="size-4" />
                </SubmitButton>
              </form>
            </Form>
          </FormCard>
        )}

        {step === "otp" && (
          <FormCard key="otp">
            <Form {...otpForm}>
              <form onSubmit={otpForm.handleSubmit(submitOtp)} className="space-y-4">
                <div className="rounded-lg border bg-secondary/50 px-3 py-2.5 text-sm">
                  <span className="text-muted-foreground">OTP bheja {identifier} pe</span>
                  <button
                    type="button"
                    onClick={() => setStep("phone")}
                    className="ml-2 text-primary underline-offset-2 hover:underline"
                  >
                    Change
                  </button>
                </div>

                <FormField
                  control={otpForm.control}
                  name="otp"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1.5">
                        <KeyRound className="size-3.5 text-muted-foreground" />
                        6-digit OTP
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={6}
                          placeholder="••• •••"
                          className="text-center text-lg tracking-[0.5em] tabular-nums"
                          {...field}
                          onChange={(e) => field.onChange(e.target.value.replace(/\D/g, ""))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Code nahi mila?</span>
                  <button type="button" className="text-primary hover:underline">
                    Resend in 30s
                  </button>
                </div>

                <SubmitButton pending={otpForm.formState.isSubmitting} pendingLabel="Verify kar rahe hain...">
                  Verify <ArrowRight className="size-4" />
                </SubmitButton>
              </form>
            </Form>
          </FormCard>
        )}

        {step === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border bg-card p-8 text-center shadow-soft-sm"
          >
            <motion.div
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 14, delay: 0.1 }}
              className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-500/15 text-emerald-600"
            >
              <CheckCircle2 className="size-7" />
            </motion.div>
            <div className="mt-4 text-xl font-semibold tracking-tight">Welcome!</div>
            <p className="mt-1 text-sm text-muted-foreground">
              Aapko {mode === "signup" ? "onboarding" : "dashboard"} pe le ja rahe hain...
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Demo notice */}
      {step !== "success" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6 flex items-start gap-2.5 rounded-lg border border-amber-200/70 bg-amber-50/60 px-3 py-2.5 text-xs text-amber-900/85 dark:border-amber-900/30 dark:bg-amber-950/20 dark:text-amber-200"
        >
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-amber-600" />
          <div>
            <span className="font-medium">Demo mode</span> — Clerk keys not configured. Any 10-digit
            phone + any 6-digit OTP signs you in.{" "}
            <Link href="/" className="underline underline-offset-2">
              Add keys
            </Link>{" "}
            to enable real auth.
          </div>
        </motion.div>
      )}
    </div>
  );
}

function FormCard({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function SubmitButton({
  pending,
  pendingLabel,
  children,
}: {
  pending: boolean;
  pendingLabel: string;
  children: React.ReactNode;
}) {
  return (
    <Button type="submit" size="lg" variant="glow" className="group w-full rounded-xl" disabled={pending}>
      <AnimatePresence mode="wait" initial={false}>
        {pending ? (
          <motion.span
            key="pending"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2 }}
            className="inline-flex items-center gap-2"
          >
            <Loader2 className="size-4 animate-spin" /> {pendingLabel}
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2 }}
            className="inline-flex items-center gap-2"
          >
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </Button>
  );
}
