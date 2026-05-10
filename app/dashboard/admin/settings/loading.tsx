import { SkeletonBase } from "@/components/skeletons/skeleton-primitives";

export default function SettingsLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <SkeletonBase className="h-7 w-40" />
        <SkeletonBase className="h-4 w-96" />
      </div>
      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        <div className="space-y-1.5 rounded-2xl border bg-card p-2 shadow-soft-sm">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonBase key={i} className="h-9 w-full rounded-lg" />
          ))}
        </div>
        <div className="rounded-2xl border bg-card p-6 shadow-soft-sm">
          <SkeletonBase className="h-5 w-44" />
          <SkeletonBase className="mt-2 h-3 w-72" />
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <SkeletonBase className="h-3 w-24" />
                <SkeletonBase className="h-10 w-full rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
