"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Plus, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { opsCreateIncident, opsPostIncidentUpdate } from "@/app/actions/ops";
import {
  type IncidentDTO,
  type IncidentSeverity,
  type IncidentStatus,
  INCIDENT_SEVERITY_TONES,
  INCIDENT_STATUS_TONES,
} from "@/lib/ops-store";
import { cn } from "@/lib/utils";

interface ServiceLite {
  id: string;
  name: string;
}

interface Props {
  incidents: IncidentDTO[];
  services: ServiceLite[];
}

export function IncidentsClient({ incidents: initial, services }: Props) {
  const [incidents, setIncidents] = React.useState(initial);
  const [creating, setCreating] = React.useState(false);

  function add(inc: IncidentDTO) {
    setIncidents((prev) => [inc, ...prev]);
  }

  function update(updated: IncidentDTO) {
    setIncidents((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Incidents</h1>
          <p className="text-sm text-muted-foreground">
            Public-facing status events. Updates here are mirrored on the public /status page.
          </p>
        </div>
        <Button size="sm" onClick={() => setCreating((c) => !c)} className="gap-1.5">
          <Plus className="size-3.5" /> {creating ? "Cancel" : "New incident"}
        </Button>
      </div>

      {creating && <NewIncidentForm services={services} onCreated={(inc) => { add(inc); setCreating(false); }} />}

      <ul className="space-y-4">
        {incidents.map((inc) => (
          <IncidentCard key={inc.id} incident={inc} onUpdate={update} />
        ))}
      </ul>
    </div>
  );
}

function NewIncidentForm({ services, onCreated }: { services: ServiceLite[]; onCreated: (inc: IncidentDTO) => void }) {
  const [title, setTitle] = React.useState("");
  const [severity, setSeverity] = React.useState<IncidentSeverity>("MINOR");
  const [affected, setAffected] = React.useState<string[]>([]);
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function submit() {
    if (!title || !message || affected.length === 0) return toast.error("Title, message, and at least one affected service are required");
    setBusy(true);
    try {
      const inc = await opsCreateIncident({ title, severity, affectedServiceIds: affected, message });
      if (inc) onCreated(inc);
      toast.success("Incident published to status page");
      setTitle("");
      setMessage("");
      setAffected([]);
      setSeverity("MINOR");
    } catch {
      toast.error("Couldn't create");
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.section initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <h2 className="text-sm font-semibold tracking-tight">Create incident</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label className="text-xs">Title</Label>
          <Input className="mt-1" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="WhatsApp delivery delays" />
        </div>
        <div>
          <Label className="text-xs">Severity</Label>
          <Select value={severity} onValueChange={(v) => setSeverity(v as IncidentSeverity)}>
            <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="MINOR">Minor</SelectItem>
              <SelectItem value="MAJOR">Major</SelectItem>
              <SelectItem value="CRITICAL">Critical</SelectItem>
              <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Affected services</Label>
          <div className="mt-1 flex flex-wrap gap-1">
            {services.map((s) => {
              const on = affected.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setAffected((prev) => on ? prev.filter((x) => x !== s.id) : [...prev, s.id])}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                    on ? "border-primary/60 bg-primary/10 text-primary" : "bg-secondary/30 text-muted-foreground hover:bg-secondary"
                  )}
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        </div>
        <div className="sm:col-span-2">
          <Label className="text-xs">Initial message (shown publicly)</Label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm shadow-soft-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            placeholder="What's happening, what we're doing about it…"
          />
        </div>
      </div>
      <div className="mt-3 flex justify-end">
        <Button size="sm" onClick={submit} disabled={busy} className="gap-1.5">
          <Send className="size-3.5" /> {busy ? "Publishing…" : "Publish incident"}
        </Button>
      </div>
    </motion.section>
  );
}

function IncidentCard({ incident, onUpdate }: { incident: IncidentDTO; onUpdate: (inc: IncidentDTO) => void }) {
  const [status, setStatus] = React.useState<IncidentStatus>(incident.status === "RESOLVED" ? "RESOLVED" : "MONITORING");
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function postUpdate() {
    if (!message.trim()) return toast.error("Update message is required");
    setBusy(true);
    try {
      const inc = await opsPostIncidentUpdate({ incidentId: incident.id, status, message });
      if (inc) onUpdate(inc);
      setMessage("");
      toast.success("Update posted");
    } catch {
      toast.error("Couldn't post");
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.li layout className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-base font-bold leading-snug">{incident.title}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize", INCIDENT_SEVERITY_TONES[incident.severity])}>
              {incident.severity.toLowerCase()}
            </span>
            <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize", INCIDENT_STATUS_TONES[incident.status])}>
              {incident.status.toLowerCase()}
            </span>
            <span className="text-[11px] text-muted-foreground">
              started {new Date(incident.startedAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
            </span>
          </div>
        </div>
      </div>

      <ol className="mt-4 space-y-2 border-l-2 border-secondary pl-4">
        {incident.updates.map((u, i) => (
          <li key={i}>
            <div className="flex items-baseline gap-2">
              <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-[9px] font-semibold capitalize", INCIDENT_STATUS_TONES[u.status])}>
                {u.status.toLowerCase()}
              </span>
              <span className="text-[11px] tabular-nums text-muted-foreground">
                {new Date(u.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
              </span>
            </div>
            <p className="mt-1 text-sm leading-snug">{u.message}</p>
          </li>
        ))}
      </ol>

      {incident.status !== "RESOLVED" && (
        <div className="mt-4 grid gap-2 border-t pt-3 sm:grid-cols-[160px_1fr_120px]">
          <Select value={status} onValueChange={(v) => setStatus(v as IncidentStatus)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="INVESTIGATING">Investigating</SelectItem>
              <SelectItem value="IDENTIFIED">Identified</SelectItem>
              <SelectItem value="MONITORING">Monitoring</SelectItem>
              <SelectItem value="RESOLVED">Resolved</SelectItem>
            </SelectContent>
          </Select>
          <Input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Update message…" />
          <Button size="sm" onClick={postUpdate} disabled={busy} className="gap-1">
            <Send className="size-3.5" /> Post
          </Button>
        </div>
      )}
    </motion.li>
  );
}
