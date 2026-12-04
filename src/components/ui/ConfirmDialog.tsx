import { useEffect, useId, useRef } from 'react';
import { Button } from './Button';

type Props = { open: boolean; title: string; description: string; confirmLabel: string; destructive?: boolean; pending?: boolean; onCancel: () => void; onConfirm: () => void };

export function ConfirmDialog({ open, title, description, confirmLabel, destructive = false, pending = false, onCancel, onConfirm }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previous = document.activeElement;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    return () => {
      if (dialog.open) dialog.close();
      if (open && previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [open]);
  return <dialog ref={ref} aria-labelledby={id + '-title'} aria-describedby={id + '-description'}
    onCancel={(event) => { event.preventDefault(); if (!pending) onCancel(); }}
    className="glass m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-line p-6 text-ink">
    <h2 id={id + '-title'} className="text-lg font-semibold">{title}</h2>
    <p id={id + '-description'} className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
    <div className="mt-6 flex flex-wrap justify-end gap-2">
      <Button autoFocus disabled={pending} onClick={onCancel}>Cancel</Button>
      <Button variant={destructive ? 'danger' : 'primary'} pending={pending} onClick={onConfirm}>{confirmLabel}</Button>
    </div>
  </dialog>;
}
