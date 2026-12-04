import type { ReactNode } from 'react';
import { Button } from './Button';

export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={'skeleton rounded-md ' + className} />;
}
export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <section className="rounded-xl border border-line px-6 py-10 text-center">
    <h2 className="font-medium">{title}</h2><p className="mx-auto mt-2 max-w-sm text-sm text-muted">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </section>;
}
export function ErrorState({ title, description, onRetry }: { title: string; description: string; onRetry?: () => void }) {
  return <section className="rounded-xl border border-line p-6" role="alert">
    <h2 className="font-medium">{title}</h2><p className="mt-2 text-sm text-muted">{description}</p>
    {onRetry && <Button className="mt-4" onClick={onRetry}>Retry</Button>}
  </section>;
}
