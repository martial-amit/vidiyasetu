import { SkeletonBase, SkeletonRow, SkeletonStatCard } from "./skeleton-primitives";

/** Skeleton matching the role-dashboard layout (PageHeader + 4 stats + activity). */
export function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      {/* header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <SkeletonBase className="h-3 w-40" />
          <SkeletonBase className="h-7 w-72" />
          <SkeletonBase className="h-3 w-96" />
        </div>
        <div className="flex gap-2">
          <SkeletonBase className="h-9 w-28 rounded-lg" />
          <SkeletonBase className="h-9 w-36 rounded-lg" />
        </div>
      </div>

      {/* stat grid */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SkeletonStatCard />
        <SkeletonStatCard />
        <SkeletonStatCard />
        <SkeletonStatCard />
      </div>

      {/* quick actions */}
      <div>
        <SkeletonBase className="h-4 w-32" />
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonBase key={i} className="h-[68px] rounded-xl" />
          ))}
        </div>
      </div>

      {/* activity */}
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border bg-card p-5">
          <SkeletonBase className="h-4 w-32" />
          <div className="mt-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <SkeletonBase className="h-4 w-40" />
          <div className="mt-4 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
