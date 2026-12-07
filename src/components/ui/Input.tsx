import { forwardRef, type InputHTMLAttributes, type LabelHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'flex h-12 w-full rounded-xl border border-border',
        'bg-input px-3.5 py-2 text-base text-foreground',
        'transition-[border-color,box-shadow] duration-150',
        'placeholder:text-muted-foreground',
        'focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/15',
        'aria-[invalid=true]:border-destructive aria-[invalid=true]:focus:ring-destructive/15',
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

/** Mensagem de erro de um campo; ligue ao input com aria-describedby={id}. */
export function FieldError({ id, children }: { id: string; children?: string | null }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="text-sm font-medium text-destructive">
      {children}
    </p>
  );
}
