import { Skeleton } from '@/components/ui/skeleton';

export default function HomeLoading() {
  return (
    <div className="space-y-12 pb-16">
      {/* Hero Skeleton */}
      <section className="bg-ocean-950 py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <Skeleton className="h-7 w-48 rounded-full bg-white/10" />
            <Skeleton className="h-12 w-full max-w-lg rounded-2xl bg-white/10" />
            <Skeleton className="h-5 w-full max-w-md rounded-xl bg-white/10" />
            <div className="flex gap-3 pt-2">
              <Skeleton className="h-11 w-40 rounded-xl bg-white/15" />
              <Skeleton className="h-11 w-36 rounded-xl bg-white/10" />
            </div>
          </div>
          <div className="lg:col-span-5">
            <Skeleton className="h-64 w-full rounded-3xl bg-white/10" />
          </div>
        </div>
      </section>

      {/* Catalog Skeleton */}
      <section className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="h-9 w-28 rounded-full" />
          <Skeleton className="h-9 w-28 rounded-full" />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-3xl border border-sand-200 bg-white p-4 shadow-sm"
            >
              <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
              <div className="mt-4 space-y-2.5">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
