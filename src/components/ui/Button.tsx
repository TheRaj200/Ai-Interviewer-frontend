import type { ButtonHTMLAttributes } from 'react';
import { LoaderCircle } from 'lucide-react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { pending?: boolean; variant?: 'default' | 'primary' | 'danger' };

export function Button({ pending = false, variant = 'default', disabled, children, className = '', ...props }: Props) {
  return (
    <button type="button" {...props} disabled={pending || disabled} aria-busy={pending}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${variant === 'primary' ? 'primary-action' : variant === 'danger' ? 'danger-action' : 'hover:bg-black/5 dark:hover:bg-white/5'} ${className}`}>
      {pending && <LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
