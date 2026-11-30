import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '../lib/utils'

export const badgeVariants = cva('whale-badge', {
  variants: {
    variant: {
      default: 'whale-badge--default',
      secondary: 'whale-badge--secondary',
      destructive: 'whale-badge--destructive',
      outline: 'whale-badge--outline',
      success: 'whale-badge--success',
      warning: 'whale-badge--warning',
      info: 'whale-badge--info',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
  VariantProps<typeof badgeVariants> {
  /** 是否在文字前显示状态圆点 */
  dot?: boolean
}

export function Badge({ className, variant, dot = false, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    >
      {dot ? <span className="whale-badge__dot" aria-hidden="true" /> : null}
      {children}
    </span>
  )
}
