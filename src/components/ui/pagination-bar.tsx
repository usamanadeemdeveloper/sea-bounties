'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

interface PaginationBarProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  previousLabel: string;
  nextLabel: string;
  pageLabel: string;
  ofLabel: string;
  isRtl?: boolean;
  className?: string;
}

export function PaginationBar({
  page,
  totalPages,
  onPageChange,
  previousLabel,
  nextLabel,
  pageLabel,
  ofLabel,
  isRtl = false,
  className,
}: PaginationBarProps) {
  if (totalPages <= 1) return null;

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 border-t border-sand-200 pt-4',
        className
      )}
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(Math.max(1, page - 1))}
      >
        {isRtl ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        {previousLabel}
      </Button>

      <span className="text-xs font-semibold text-ocean-900/75">
        {pageLabel} {page} {ofLabel} {totalPages}
      </span>

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
      >
        {nextLabel}
        {isRtl ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </Button>
    </div>
  );
}
