"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Loader2, ArrowRight, MapPin, Phone, School, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { toast } from "@/components/ui/toast";

const schema = z.object({
  name: z.string().min(2, "Naam likhiye"),
  schoolName: z.string().min(2, "School ka naam zaroori hai"),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "10-digit Indian mobile number daaliye"),
  city: z.string().min(2, "City likhiye"),
});

type FormValues = z.infer<typeof schema>;

export function DemoCta() {
  const [submitted, setSubmitted] = React.useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", schoolName: "", phone: "", city: "" },
    mode: "onBlur",
  });

  async function onSubmit(values: FormValues) {
    // TODO: wire up to /api/demo when backend is ready (Razorpay/AiSensy/etc.).
    await new Promise((r) => setTimeout(r, 900));
    toast.success("Demo book ho gaya!", {
      description: `${values.name}, hum 24 ghante me call karenge.`,
    });
    setSubmitted(true);
  }

  return (
    <section id="demo" className="relative py-24 sm:py-32">
      <div className="container">
        <div className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-primary via-blue-600 to-indigo-700 p-1 shadow-soft-lg">
          <div className="relative rounded-[22px] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8 sm:p-14 grain">
            <Aurora />
            <div className="grid items-center gap-12 lg:grid-cols-2">
              {/* Copy */}
              <div className="text-center text-white lg:text-left">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-medium text-white/85">
                  <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Free demo · 24-hour setup
                </span>
                <h2 className="mt-5 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
                  Aaj hi shuru karein.
                </h2>
                <p className="mt-4 max-w-md text-balance text-base text-white/70">
                  Aapka school, aapki language, aapki speed. Form bhariye — hamari team
                  24 ghante ke andar contact karegi.
                </p>
                <div className="mt-6 hidden flex-wrap gap-x-6 gap-y-2 text-sm text-white/70 lg:flex">
                  <Bullet>3 months free</Bullet>
                  <Bullet>No credit card</Bullet>
                  <Bullet>Cancel anytime</Bullet>
                </div>
              </div>

              {/* Form */}
              <div className="relative">
                <AnimatePresence mode="wait">
                  {!submitted ? (
                    <motion.div
                      key="form"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.4 }}
                      className="rounded-2xl border bg-background p-6 shadow-soft-lg"
                    >
                      <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5">
                          <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-foreground/80">Aapka naam</FormLabel>
                                <FormControl>
                                  <InputWithIcon icon={<User className="size-4" />} placeholder="Ramesh Yadav" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="schoolName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-foreground/80">School ka naam</FormLabel>
                                <FormControl>
                                  <InputWithIcon icon={<School className="size-4" />} placeholder="Vidya Mandir Public School" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            <FormField
                              control={form.control}
                              name="phone"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-foreground/80">Mobile</FormLabel>
                                  <FormControl>
                                    <InputWithIcon
                                      icon={<Phone className="size-4" />}
                                      placeholder="98765 43210"
                                      inputMode="tel"
                                      maxLength={10}
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="city"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-foreground/80">City</FormLabel>
                                  <FormControl>
                                    <InputWithIcon icon={<MapPin className="size-4" />} placeholder="Lucknow" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <Button
                            type="submit"
                            size="lg"
                            variant="glow"
                            className="mt-2 w-full rounded-xl"
                            disabled={form.formState.isSubmitting}
                          >
                            {form.formState.isSubmitting ? (
                              <>
                                <Loader2 className="size-4 animate-spin" />
                                Booking...
                              </>
                            ) : (
                              <>
                                Free Demo Book Karein
                                <ArrowRight className="size-4" />
                              </>
                            )}
                          </Button>
                          <p className="text-center text-[11px] text-muted-foreground">
                            Submit karke aap hamari{" "}
                            <a href="#" className="underline underline-offset-2">privacy policy</a>{" "}
                            se sehmati dete hain.
                          </p>
                        </form>
                      </Form>
                    </motion.div>
                  ) : (
                    <ThankYouState
                      key="thanks"
                      name={form.getValues("name")}
                      onReset={() => {
                        form.reset();
                        setSubmitted(false);
                      }}
                    />
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function InputWithIcon({
  icon,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { icon: React.ReactNode }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
        {icon}
      </span>
      <Input className="pl-10" {...props} />
    </div>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2">
      <CheckCircle2 className="size-4 text-emerald-400" />
      {children}
    </span>
  );
}

function Aurora() {
  return (
    <>
      <div
        aria-hidden
        className="absolute -top-32 left-1/4 h-72 w-72 rounded-full bg-primary/40 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-violet-500/30 blur-3xl"
      />
    </>
  );
}

function ThankYouState({ name, onReset }: { name: string; onReset: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-2xl border bg-background p-8 text-center shadow-soft-lg"
    >
      <Confetti />
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 240, damping: 14, delay: 0.1 }}
        className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-500/15 text-emerald-600"
      >
        <CheckCircle2 className="size-8" />
      </motion.div>
      <h3 className="mt-5 text-2xl font-semibold tracking-tight">Shukriya, {name.split(" ")[0]}!</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
        Aapki demo book ho gayi hai. Hamari team agle 24 ghante me aapko WhatsApp pe contact karegi.
      </p>
      <Button variant="ghost" size="sm" className="mt-6" onClick={onReset}>
        Book another demo
      </Button>
    </motion.div>
  );
}

function Confetti() {
  // Simple, dependency-free CSS-driven confetti
  const pieces = React.useMemo(
    () =>
      Array.from({ length: 24 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.4,
        duration: 1.2 + Math.random() * 0.8,
        rotate: Math.random() * 360,
        color: ["#2563EB", "#10B981", "#F59E0B", "#8B5CF6", "#EF4444"][i % 5],
      })),
    []
  );

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: -40, x: 0, rotate: 0, opacity: 0 }}
          animate={{ y: 360, rotate: p.rotate, opacity: [0, 1, 1, 0] }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeOut" }}
          style={{ left: `${p.left}%`, backgroundColor: p.color }}
          className="absolute top-0 h-2 w-1.5 rounded-sm"
        />
      ))}
    </div>
  );
}
