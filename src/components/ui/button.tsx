import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',

        primary:
          'rounded-full bg-[#5f8c73] text-white font-semibold shadow-[0_8px_14px_-6px_rgba(58,107,77,0.55)] transition-all hover:bg-[#557f68] active:scale-[0.98]',

        clear:
          'rounded-full border border-white/70 bg-white/10 backdrop-blur-[3px] text-[#3a6b4d] font-semibold shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),inset_0_-1px_1px_rgba(255,255,255,0.35),0_8px_24px_rgba(58,107,77,0.1)] transition-all hover:bg-white/20 active:scale-[0.98]',

        glass:
          'rounded-full border-2 border-white/80 bg-[radial-gradient(ellipse_at_center,rgba(142,197,160,0.18)_0%,rgba(255,255,255,0.6)_75%)] backdrop-blur-xl backdrop-saturate-[180%] text-[#3a6b4d] font-semibold shadow-[inset_0_1px_1px_#ffffff,inset_0_-1px_1px_rgba(142,197,160,0.25),0_8px_24px_rgba(58,107,77,0.12)] transition-all active:scale-[0.98]',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline:
          'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline'
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 px-3',
        lg: 'h-11 px-8',
        icon: 'h-10 w-10'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
)

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
