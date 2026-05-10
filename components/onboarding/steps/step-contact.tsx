"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, MapPin, Phone, User } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { contactStepSchema, type ContactStepValues, StepNav } from "../onboarding-flow";
import { Heading } from "./step-school";

interface Props {
  value: ContactStepValues;
  onValid: (v: ContactStepValues) => void;
  onBack: () => void;
}

export function StepContact({ value, onValid, onBack }: Props) {
  const form = useForm<ContactStepValues>({
    resolver: zodResolver(contactStepSchema),
    defaultValues: value,
    mode: "onBlur",
  });

  return (
    <div>
      <Heading
        title="Contact details ☎️"
        subtitle="Hum aapko WhatsApp pe aur email pe important updates bhejenge."
      />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onValid)} className="mt-8 space-y-5">
          <FormField
            control={form.control}
            name="principalName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Principal / Admin ka naam</FormLabel>
                <FormControl>
                  <IconInput icon={<User className="size-4" />} placeholder="Harpreet Singh" autoFocus {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <IconInput
                      icon={<Mail className="size-4" />}
                      type="email"
                      autoComplete="email"
                      placeholder="principal@school.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mobile</FormLabel>
                  <FormControl>
                    <IconInput
                      icon={<Phone className="size-4" />}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={10}
                      placeholder="98765 43210"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>School ka address</FormLabel>
                <FormControl>
                  <IconInput
                    icon={<MapPin className="size-4" />}
                    placeholder="Pakhowal Road, Ludhiana, Punjab 141008"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <StepNav primaryLabel="Continue" onBack={onBack} />
        </form>
      </Form>
    </div>
  );
}

function IconInput({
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
