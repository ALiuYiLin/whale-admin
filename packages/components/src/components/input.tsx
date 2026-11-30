import * as React from 'react'

import { cn } from '../lib/utils'

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn('whale-input', className)}
        {...props}
      />
    )
  },
)
Input.displayName = 'Input'
