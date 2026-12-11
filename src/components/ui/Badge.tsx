import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>svg]:pointer-events-none [&>svg]:size-3!',
  {
    variants: {
      variant: {
        default: 'bg-ocean-100 text-ocean-900',
        ocean: 'bg-ocean-100 text-ocean-900',
        coral: 'bg-coral-500/15 text-coral-600',
        sand: 'bg-sand-100 text-ocean-900',
        secondary: 'bg-sand-100 text-ocean-900',
        destructive: 'bg-coral-500/15 text-coral-600',
        outline: 'border-sand-200 text-ocean-900',
        ghost: 'hover:bg-sand-100 text-ocean-900',
        link: 'text-ocean-800 underline-offset-4 hover:underline',
      },
    },
    defaultVariants: {
      variant: 'ocean',
    },
  }
);

function Badge({
  className,
  variant = 'ocean',
  render,
  ...props
}: useRender.ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: 'span',
    props: mergeProps<'span'>(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: 'badge',
      variant,
    },
  });
}

export { Badge, badgeVariants };
