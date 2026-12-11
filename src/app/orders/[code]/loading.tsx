import { Skeleton } from '@/components/ui/skeleton';

export default function OrderConfirmationLoading() {
  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-5 rounded-3xl border border-sand-200 bg-white p-6 text-center shadow-sm sm:p-10">
        <Skeleton className="mx-auto h-16 w-16 rounded-2xl" />
        <Skeleton className="mx-auto h-6 w-40 rounded-full" />
        <Skeleton className="mx-auto h-8 w-56" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <div className="flex flex-col gap-3 sm:flex-row">
          <Skeleton className="h-11 flex-1 rounded-xl" />
          <Skeleton className="h-11 flex-1 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
