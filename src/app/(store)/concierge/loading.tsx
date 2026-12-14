import { Skeleton } from '@/components/ui/skeleton';

export default function ConciergeLoading() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex h-[calc(100dvh-11rem)] flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-sand-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-9 w-9 rounded-xl" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-40 rounded" />
              <Skeleton className="h-3 w-56 rounded" />
            </div>
          </div>
          <Skeleton className="h-8 w-20 rounded-xl" />
        </div>
        <div className="flex-1 space-y-4 p-5">
          <Skeleton className="h-16 w-3/4 rounded-2xl" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-8 w-36 rounded-xl" />
            <Skeleton className="h-8 w-44 rounded-xl" />
            <Skeleton className="h-8 w-40 rounded-xl" />
          </div>
        </div>
        <div className="border-t border-sand-200 p-4">
          <Skeleton className="h-12 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
