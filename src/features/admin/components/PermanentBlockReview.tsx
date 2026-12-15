'use client';

import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface PermanentBlockReviewProps {
  ipAddress: string;
  reviewAction: (payload: FormData) => void;
  isPending: boolean;
  className?: string;
}

/** Approve or dismiss a recommended permanent block. Nothing becomes permanent without this click. */
export function PermanentBlockReview({
  ipAddress,
  reviewAction,
  isPending,
  className,
}: PermanentBlockReviewProps) {
  return (
    <form action={reviewAction} className={className}>
      <input type="hidden" name="ipAddress" value={ipAddress} />
      <div className="flex gap-2">
        <Button
          type="submit"
          name="decision"
          value="approve"
          size="sm"
          disabled={isPending}
          className="flex-1 bg-coral-600 text-white hover:bg-coral-600/90"
        >
          <Check className="h-3.5 w-3.5" />
          Block permanently
        </Button>
        <Button
          type="submit"
          name="decision"
          value="dismiss"
          variant="outline"
          size="sm"
          disabled={isPending}
          className="flex-1"
        >
          <X className="h-3.5 w-3.5" />
          Keep temporary
        </Button>
      </div>
    </form>
  );
}
