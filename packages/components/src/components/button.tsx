import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '../lib/utils'

export const buttonVariants = cva('whale-button', {
  variants: {
    variant: {
      default: 'whale-button--default',
      neutral: 'whale-button--neutral',
      secondary: 'whale-button--secondary',
      outline: 'whale-button--outline',
      ghost: 'whale-button--ghost',
      destructive: 'whale-button--destructive',
      link: 'whale-button--link',
    },
    size: {
      default: 'whale-button--md',
      sm: 'whale-button--sm',
      lg: 'whale-button--lg',
      icon: 'whale-button--icon',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
})

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
  VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'

    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    )
  },
)
Button.displayName = 'Button'
