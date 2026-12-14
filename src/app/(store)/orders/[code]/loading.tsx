import { Skeleton } from '@/components/ui/skeleton';

export default function OrderConfirmationLoading() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Compact Top Header Bar */}
      <div className="flex flex-col gap-5 rounded-3xl border border-sand-200 bg-white p-5 shadow-sm sm:p-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <Skeleton className="h-12 w-12 shrink-0 rounded-2xl" />
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-5 w-24 rounded-lg" />
            </div>
            <Skeleton className="h-7 w-56 rounded-lg sm:w-72" />
            <Skeleton className="h-4 w-64 rounded-lg sm:w-80" />
          </div>
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row lg:shrink-0">
          <Skeleton className="h-11 w-full rounded-xl sm:w-44" />
          <Skeleton className="h-11 w-full rounded-xl sm:w-40" />
        </div>
      </div>

      {/* 2-Column Body */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-7">
          <div className="grid gap-3 rounded-2xl border border-sand-200 bg-white p-4 sm:grid-cols-3 sm:p-5">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="space-y-2">
                <Skeleton className="h-3 w-24 rounded" />
                <Skeleton className="h-5 w-28 rounded-lg" />
              </div>
            ))}
          </div>

          <Skeleton className="h-36 w-full rounded-2xl" />
          <Skeleton className="h-60 w-full rounded-2xl" />
        </div>

        <div className="space-y-4 lg:col-span-5">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-16 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
