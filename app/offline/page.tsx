import { CloudOff } from "lucide-react";
import { OfflineActions } from "./offline-actions";

export const metadata = { title: "Offline" };

/**
 * The offline shell that the service worker falls back to when a
 * navigation can't be served from cache or network. Stays intentionally
 * minimal — bilingual copy + a Try-again button that hard-reloads to
 * re-attempt the network, plus a Link back to the dashboard.
 */
export default function OfflinePage() {
  return (
    <div className="grid min-h-dvh place-items-center bg-gradient-to-b from-background via-background to-secondary/20 p-6">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-5 grid size-16 place-items-center rounded-2xl bg-amber-500/10 text-amber-600">
          <CloudOff className="size-8" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">No internet right now</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Kuch features offline support karte hain. Internet wapas aate hi sab sync ho jayega.
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Some features stay offline-friendly. As soon as you&apos;re back online, your data will sync.
        </p>
        <OfflineActions />
        <p className="mt-6 text-[11px] text-muted-foreground">
          Tip: turn aeroplane mode on + off to reset your phone&apos;s connection if this keeps happening.
        </p>
      </div>
    </div>
  );
}
