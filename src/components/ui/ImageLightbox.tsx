'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Expand, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface ImageLightboxProps {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  preload?: boolean;
  compact?: boolean;
}

export function ImageLightbox({
  src,
  alt,
  className,
  imageClassName,
  sizes = '(max-width: 1024px) 100vw, 50vw',
  preload = false,
  compact = false,
}: ImageLightboxProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`View full screen: ${alt}`}
        className={cn(
          'group relative block w-full cursor-zoom-in overflow-hidden text-left focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
          className
        )}
      >
        <Image
          src={src}
          alt={alt}
          fill
          preload={preload}
          sizes={sizes}
          className={cn(
            'object-cover transition-transform duration-300 group-hover:scale-[1.02]',
            imageClassName
          )}
        />
        <span
          className={cn(
            'pointer-events-none absolute inline-flex items-center justify-center gap-1.5 rounded-full bg-ocean-950/75 text-white backdrop-blur-sm transition-opacity',
            compact
              ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-1.5 opacity-85 group-hover:opacity-100'
              : 'bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 text-[11px] font-semibold leading-none opacity-90 group-hover:opacity-100'
          )}
        >
          <Expand className={cn('shrink-0', compact ? 'h-3 w-3' : 'h-3.5 w-3.5')} />
          {!compact && <span>Full Screen</span>}
        </span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className="max-w-[95vw] border-0 bg-transparent p-0 shadow-none sm:max-w-4xl"
        >
          <DialogTitle className="sr-only">{alt}</DialogTitle>
          <div className="relative overflow-hidden rounded-2xl bg-ocean-950 ring-1 ring-white/15">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setOpen(false)}
                    aria-label="Close full screen preview"
                    className="absolute top-3 right-3 z-10 rounded-full bg-ocean-950/80 text-white backdrop-blur-sm hover:bg-ocean-900 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                }
              />
              <TooltipContent>Close</TooltipContent>
            </Tooltip>
            <div className="relative h-[75dvh] w-full sm:h-[82dvh]">
              <Image
                src={src}
                alt={alt}
                fill
                sizes="95vw"
                className="object-contain p-2 sm:p-4"
              />
            </div>
            <div className="border-t border-white/10 bg-ocean-950/90 px-4 py-2.5 text-center text-xs font-medium text-ocean-100">
              {alt}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
