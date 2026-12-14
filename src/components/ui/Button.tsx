import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  "group/button inline-flex cursor-pointer shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-ocean-800 text-white hover:bg-ocean-900',
        primary: 'bg-ocean-800 text-white hover:bg-ocean-900',
        secondary: 'bg-coral-600 text-white hover:bg-coral-600/90',
        outline:
          'border-sand-200 bg-white text-ocean-950 hover:bg-sand-100',
        ghost: 'text-ocean-900 hover:bg-sand-100',
        destructive: 'bg-coral-600/10 text-coral-600 hover:bg-coral-600/20',
        link: 'text-ocean-800 underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 gap-1.5 px-4 py-2',
        md: 'h-10 gap-1.5 px-4 py-2',
        xs: 'h-7 gap-1 rounded-lg px-2 text-xs',
        sm: 'h-8 gap-1.5 rounded-lg px-3 text-xs',
        lg: 'h-11 gap-2 rounded-xl px-6 text-base',
        icon: 'size-9',
        'icon-xs': 'size-6 rounded-lg',
        'icon-sm': 'size-8 rounded-lg',
        'icon-lg': 'size-10',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

function Button({
  className,
  variant = 'primary',
  size = 'md',
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
