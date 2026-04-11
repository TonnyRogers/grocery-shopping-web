import { forwardRef, type InputHTMLAttributes, type LabelHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'flex h-10 w-full rounded-[calc(0.75rem-2px)] border border-border',
        'bg-input px-3 py-2 text-base',
        'transition-all duration-300',
        'placeholder:text-muted-foreground',
        'focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export const Label = forwardRef<HTMLLabelElement, LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        'text-sm font-medium text-foreground',
        'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-70',
        className,
      )}
      {...props}
    />
  )
);
Label.displayName = 'Label';
