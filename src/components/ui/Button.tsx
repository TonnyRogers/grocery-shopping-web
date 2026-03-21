import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'primary';
  size?: 'sm' | 'default' | 'lg';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'default', size = 'default', className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-xl font-medium border-0 cursor-pointer',
          'transition-all duration-300 [transition-timing-function:cubic-bezier(0.68,-0.55,0.265,1.55)]',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
          'focus:outline-none focus:ring-2 focus:ring-ring',
          variant === 'primary' && [
            'text-white [background:var(--gradient-primary)] shadow-soft',
            'hover:shadow-glow hover:scale-105',
          ],
          variant === 'outline' && [
            'bg-transparent text-foreground border border-border',
            'hover:bg-accent',
          ],
          variant === 'ghost' && [
            'bg-transparent text-foreground',
            'hover:bg-accent',
          ],
          (variant === 'default' || !variant) && [
            'bg-primary text-primary-foreground',
            'hover:bg-primary-dark',
          ],
          size === 'sm' && 'h-8 px-3 text-sm',
          size === 'lg' && 'h-12 px-8 text-base',
          (size === 'default' || !size) && 'h-10 px-4 text-sm',
          className,
        )}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
