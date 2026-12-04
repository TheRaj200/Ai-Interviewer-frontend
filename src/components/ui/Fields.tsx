import { useId } from 'react';
import type { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes, ReactNode } from 'react';

type Meta = { label: string; error?: string; hint?: string };

function FieldLayout({ id, label, error, hint, children }: Meta & { id: string; children: ReactNode }) {
  return <div className="space-y-1.5">
    <label htmlFor={id} className="block text-sm font-medium">{label}</label>
    {children}
    {error ? <p id={id + '-message'} role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p> : hint ? <p id={id + '-message'} className="text-sm text-muted">{hint}</p> : null}
  </div>;
}

export function Input({ label, error, hint, id, className = '', ...props }: Meta & InputHTMLAttributes<HTMLInputElement>) {
  const generated = useId();
  const fieldId = id ?? generated;
  return <FieldLayout id={fieldId} label={label} {...(error ? { error } : {})} {...(hint ? { hint } : {})}>
    <input {...props} id={fieldId} className={'field ' + className} aria-invalid={Boolean(error)} aria-describedby={error || hint ? fieldId + '-message' : undefined} />
  </FieldLayout>;
}

export function Textarea({ label, error, hint, id, className = '', ...props }: Meta & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const generated = useId();
  const fieldId = id ?? generated;
  return <FieldLayout id={fieldId} label={label} {...(error ? { error } : {})} {...(hint ? { hint } : {})}>
    <textarea {...props} id={fieldId} className={'field resize-y ' + className} aria-invalid={Boolean(error)} aria-describedby={error || hint ? fieldId + '-message' : undefined} />
  </FieldLayout>;
}

export function Select({ label, error, hint, id, className = '', children, ...props }: Meta & SelectHTMLAttributes<HTMLSelectElement>) {
  const generated = useId();
  const fieldId = id ?? generated;
  return <FieldLayout id={fieldId} label={label} {...(error ? { error } : {})} {...(hint ? { hint } : {})}>
    <select {...props} id={fieldId} className={'field ' + className} aria-invalid={Boolean(error)} aria-describedby={error || hint ? fieldId + '-message' : undefined}>{children}</select>
  </FieldLayout>;
}
