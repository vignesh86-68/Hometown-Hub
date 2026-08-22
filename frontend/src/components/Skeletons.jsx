export function SkeletonLine({ className = '' }) {
  return <div className={`animate-pulse rounded-md bg-neutral-200 ${className}`} />;
}

export function SkeletonCommunityCard() {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5">
      <SkeletonLine className="h-4 w-2/3" />
      <SkeletonLine className="mt-3 h-3 w-1/2" />
      <SkeletonLine className="mt-3 h-3 w-full" />
      <SkeletonLine className="mt-2 h-3 w-4/5" />
      <SkeletonLine className="mt-4 h-3 w-1/3" />
    </div>
  );
}

export function SkeletonPostCard() {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4">
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 animate-pulse rounded-full bg-neutral-200" />
        <div className="flex-1">
          <SkeletonLine className="h-3.5 w-32" />
          <SkeletonLine className="mt-1.5 h-2.5 w-16" />
        </div>
      </div>
      <SkeletonLine className="mt-4 h-3 w-full" />
      <SkeletonLine className="mt-2 h-3 w-4/5" />
      <div className="mt-4 flex gap-4 border-t border-neutral-100 pt-3">
        <SkeletonLine className="h-3 w-10" />
        <SkeletonLine className="h-3 w-10" />
      </div>
    </div>
  );
}

export function SkeletonEventCard() {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4">
      <SkeletonLine className="h-4 w-1/2" />
      <SkeletonLine className="mt-2.5 h-3 w-1/3" />
      <SkeletonLine className="mt-1.5 h-3 w-1/4" />
      <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3">
        <SkeletonLine className="h-3 w-16" />
        <SkeletonLine className="h-7 w-20 rounded-lg" />
      </div>
    </div>
  );
}
