"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Building2,
  CalendarRange,
  CreditCard,
  DatabaseBackup,
  Download,
  Phone,
  Plus,
  ShieldAlert,
  UserPlus,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/app/dashboard/admin/students/switch";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { AvatarUpload } from "@/components/admin/avatar-upload";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toast";

const SECTIONS = [
  { id: "profile", label: "School profile", icon: Building2 },
  { id: "academic", label: "Academic year", icon: CalendarRange },
  { id: "users", label: "Users", icon: Users },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "subscription", label: "Subscription", icon: CreditCard },
  { id: "data", label: "Data export", icon: DatabaseBackup },
  { id: "danger", label: "Danger zone", icon: ShieldAlert },
] as const;
type SectionId = (typeof SECTIONS)[number]["id"];

export function SettingsClient() {
  const [section, setSection] = React.useState<SectionId>("profile");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="School profile, users, notifications, subscription — sab kuch yahan."
      />

      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        {/* Sidebar */}
        <nav className="space-y-1 rounded-2xl border bg-card p-2 shadow-soft-sm">
          {SECTIONS.map((s) => {
            const Icon = s.icon;
            const active = s.id === section;
            const danger = s.id === "danger";
            return (
              <button
                key={s.id}
                onClick={() => setSection(s.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? danger
                      ? "bg-rose-500/10 text-rose-600"
                      : "bg-primary/8 text-primary"
                    : "text-foreground/70 hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon className="size-4" />
                <span className="flex-1 text-left">{s.label}</span>
                {active && (
                  <motion.span
                    layoutId="settings-active"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className={cn("h-5 w-0.5 rounded-r", danger ? "bg-rose-500" : "bg-primary")}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Content */}
        <div className="space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={section}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              {section === "profile" && <ProfileSection />}
              {section === "academic" && <AcademicSection />}
              {section === "users" && <UsersSection />}
              {section === "notifications" && <NotificationsSection />}
              {section === "subscription" && <SubscriptionSection />}
              {section === "data" && <DataSection />}
              {section === "danger" && <DangerSection />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-6 shadow-soft-sm">
      <div className="mb-5">
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

// ----- Profile -----------------------------------------------------------

function ProfileSection() {
  const [logo, setLogo] = React.useState<string | undefined>(undefined);
  const [color, setColor] = React.useState("#2563EB");
  const [saving, setSaving] = React.useState(false);

  function save() {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success("School profile saved");
    }, 700);
  }

  return (
    <Section title="School profile" description="Logo, name, address, primary color — receipts aur report cards me dikhega.">
      <div className="space-y-5">
        <AvatarUpload value={logo} onChange={setLogo} initials="DAV" primaryColor={color} hint="Square recommended · max 2MB" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="School name" defaultValue="DAV Public School, Ludhiana" />
          <Field label="Affiliation" defaultValue="CBSE · 1234567" />
          <Field label="Phone" defaultValue="+91 161 245 2121" />
          <Field label="Email" defaultValue="info@davludhiana.example" />
        </div>
        <Field label="Address" defaultValue="Pakhowal Road, Ludhiana, Punjab 141008" />

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">Primary color</label>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            {["#2563EB", "#10B981", "#8B5CF6", "#F59E0B", "#EF4444", "#06B6D4", "#0F172A"].map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                aria-label={c}
                className={cn(
                  "size-9 rounded-full ring-offset-background transition-all",
                  color.toLowerCase() === c.toLowerCase()
                    ? "ring-2 ring-foreground/80 ring-offset-2 scale-110"
                    : "ring-1 ring-border hover:scale-105"
                )}
                style={{ backgroundColor: c }}
              />
            ))}
            <label className="ml-2 inline-flex items-center gap-2 rounded-full border bg-background px-3 py-2 text-sm font-medium">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value.toUpperCase())}
                className="h-5 w-5 cursor-pointer rounded-full border-0 bg-transparent p-0"
              />
              <span className="font-mono text-xs tabular-nums">{color.toUpperCase()}</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <Button variant="glow" onClick={save} disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </div>
    </Section>
  );
}

function Field({ label, defaultValue }: { label: string; defaultValue?: string }) {
  return (
    <div>
      <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</label>
      <Input className="mt-1.5" defaultValue={defaultValue} />
    </div>
  );
}

// ----- Academic year -----------------------------------------------------

function AcademicSection() {
  const years = [
    { name: "2025-26", active: true, classes: 5, students: 30 },
    { name: "2024-25", active: false, classes: 5, students: 28 },
  ];
  return (
    <Section title="Academic years" description="Active year ke saath naye students/exams jud-te hain.">
      <ul className="space-y-2">
        {years.map((y) => (
          <li key={y.name} className="flex items-center justify-between rounded-xl border bg-background p-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">{y.name}</span>
                {y.active && <Badge variant="success" className="rounded-full text-[10px]">Active</Badge>}
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                {y.classes} classes · {y.students} students
              </div>
            </div>
            {!y.active && <Button variant="outline" size="sm">Make active</Button>}
          </li>
        ))}
      </ul>
      <Button variant="outline" size="sm" className="mt-4">
        <Plus className="size-3.5" /> Start new academic year
      </Button>
    </Section>
  );
}

// ----- Users -------------------------------------------------------------

function UsersSection() {
  const users = [
    { name: "Harpreet Singh", role: "Admin", phone: "+91 98765 43200" },
    { name: "Sunita Sharma", role: "Teacher", phone: "+91 98765 00001" },
    { name: "Anjali Kapoor", role: "Teacher", phone: "+91 98765 00003" },
  ];
  return (
    <Section title="Users" description="Admins aur teachers ko phone OTP ke through invite karein.">
      <ul className="divide-y rounded-xl border">
        {users.map((u) => (
          <li key={u.name} className="flex items-center gap-3 px-4 py-3">
            <Avatar className="size-9 border">
              <AvatarFallback className="text-xs">{u.name[0]}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{u.name}</div>
              <div className="text-xs text-muted-foreground">
                <Phone className="-mt-0.5 mr-1 inline size-3" />
                <span className="tabular-nums">{u.phone}</span>
              </div>
            </div>
            <Badge variant={u.role === "Admin" ? "default" : "soft"} className="rounded-full text-[10px] uppercase">{u.role}</Badge>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Input placeholder="98XXXXXXXX" className="max-w-xs tabular-nums" />
        <select className="h-10 rounded-md border bg-background px-3 text-sm">
          <option>Teacher</option>
          <option>Admin</option>
        </select>
        <Button variant="glow" size="sm">
          <UserPlus className="size-3.5" /> Invite via OTP
        </Button>
      </div>
    </Section>
  );
}

// ----- Notifications ----------------------------------------------------

function NotificationsSection() {
  const [opts, setOpts] = React.useState({
    email: true,
    whatsapp: true,
    push: false,
  });
  return (
    <Section title="Notification preferences" description="Aapke own notifications ke liye — alag se WhatsApp triggers Communications page me hain.">
      <ul className="space-y-2.5">
        {[
          { key: "email", label: "Email digest", caption: "Daily summary, 8am" },
          { key: "whatsapp", label: "WhatsApp critical alerts", caption: "Defaulters, low attendance" },
          { key: "push", label: "Browser push", caption: "Real-time on this device" },
        ].map((o) => (
          <li key={o.key} className="flex items-center justify-between rounded-xl border bg-background p-3.5">
            <div>
              <div className="text-sm font-medium">{o.label}</div>
              <div className="text-[11px] text-muted-foreground">{o.caption}</div>
            </div>
            <Switch
              checked={opts[o.key as keyof typeof opts]}
              onCheckedChange={(v) => setOpts({ ...opts, [o.key]: v })}
              aria-label={o.label}
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}

// ----- Subscription -----------------------------------------------------

function SubscriptionSection() {
  return (
    <Section title="Subscription & billing" description="Pro plan · trial active · auto-renew off until activated.">
      <div className="rounded-2xl border bg-gradient-to-br from-primary/[0.06] to-card p-5">
        <div className="flex items-center justify-between">
          <div>
            <Badge variant="warning" className="rounded-full">Trial</Badge>
            <div className="mt-2 text-2xl font-semibold">Pro · ₹25 / student / month</div>
            <p className="mt-0.5 text-xs text-muted-foreground">30 students × ₹25 = ₹750/month after trial</p>
          </div>
          <Button variant="glow">
            <CreditCard className="size-4" /> Activate
          </Button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
          {[
            { label: "Trial ends", value: "60 days" },
            { label: "Next bill", value: "—" },
            { label: "Students", value: "30" },
            { label: "Receipts auto-GST", value: "On" },
          ].map((m) => (
            <div key={m.label} className="rounded-lg bg-background/70 px-3 py-2 ring-1 ring-border">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{m.label}</div>
              <div className="mt-0.5 font-semibold">{m.value}</div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

// ----- Data export ------------------------------------------------------

function DataSection() {
  return (
    <Section title="Data export" description="Aapka school data — students, attendance, fees, results — sab download karein.">
      <ul className="space-y-2">
        {[
          { label: "Students (Excel)", caption: "30 students · admission no, parents, contact" },
          { label: "Attendance log (CSV)", caption: "Per student per day, last 12 months" },
          { label: "Fees ledger (Excel)", caption: "Payments + pending + receipts" },
          { label: "Full backup (ZIP)", caption: "Sab data + photos · ~50 MB" },
        ].map((d) => (
          <li key={d.label} className="flex items-center justify-between rounded-xl border bg-background p-3.5">
            <div>
              <div className="text-sm font-medium">{d.label}</div>
              <div className="text-[11px] text-muted-foreground">{d.caption}</div>
            </div>
            <Button variant="outline" size="sm">
              <Download className="size-3.5" /> Download
            </Button>
          </li>
        ))}
      </ul>
    </Section>
  );
}

// ----- Danger zone ------------------------------------------------------

function DangerSection() {
  const [pending, setPending] = React.useState(false);
  return (
    <Section title="Danger zone" description="Irreversible actions. Double-confirm karein.">
      <div className="rounded-xl border border-rose-300/50 bg-rose-50/40 p-4 dark:border-rose-900/30 dark:bg-rose-950/15">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-rose-600" />
          <div className="flex-1">
            <div className="text-sm font-semibold text-rose-900 dark:text-rose-200">Delete school</div>
            <p className="mt-1 text-xs text-rose-900/85 dark:text-rose-200/80">
              Saara data permanently delete ho jayega — students, fees, attendance, receipts. Backup le lijiye pehle.
            </p>
          </div>
          <Button variant="destructive" onClick={() => setPending(true)}>Delete school</Button>
        </div>
      </div>

      <ConfirmDialog
        open={pending}
        onOpenChange={setPending}
        title="Delete this school?"
        description="Yeh action permanent hai. Aapka saara data 7 days me hard-delete ho jayega."
        confirmLabel="Yes, delete everything"
        destructive
        onConfirm={() => {
          setPending(false);
          toast.error("Demo mode — actual deletion disabled.");
        }}
      />
    </Section>
  );
}
