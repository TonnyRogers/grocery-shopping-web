import { cn } from '@/lib/utils';

export type ButtonVariant = 'default' | 'primary' | 'outline' | 'ghost' | 'destructive';
/** `icon` e `icon-sm` são quadrados; `icon`/`default`/`lg` têm 44px+ de área de toque. */
export type ButtonSize = 'sm' | 'default' | 'lg' | 'icon' | 'icon-sm';

/** Classes do botão, para elementos que não são <Button> (ex.: <Link>, ações de AlertDialog). */
export function buttonVariants({
  variant = 'default',
  size = 'default',
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-xl font-semibold border-0 cursor-pointer select-none',
    'transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.97]',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
    // Botão sólido desabilitado: cinza legível, em vez de verde desbotado (o rótulo pode explicar o motivo).
    (variant === 'primary' || variant === 'default' || variant === 'destructive') &&
      'disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 disabled:shadow-none',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    '[&_svg]:shrink-0',
    (variant === 'primary' || variant === 'default') &&
      'bg-primary text-primary-foreground shadow-soft hover:bg-primary-dark',
    variant === 'outline' && 'bg-card text-foreground border border-border hover:bg-accent',
    variant === 'ghost' && 'bg-transparent text-foreground hover:bg-accent',
    variant === 'destructive' && 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
    size === 'sm' && 'h-9 px-3 text-sm',
    size === 'default' && 'h-11 px-4 text-sm',
    size === 'lg' && 'h-12 px-6 text-base',
    size === 'icon' && 'h-11 w-11 shrink-0 p-0',
    size === 'icon-sm' && 'h-9 w-9 shrink-0 p-0',
    className,
  );
}
