import type { ReactNode } from 'react';

interface FieldProps {
  label: string;
  value?: ReactNode;
  hint?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
}

export function Field({ label, value, hint, htmlFor, children }: FieldProps) {
  return (
    <div className="field">
      <div className="field__top">
        <label className="field__label" htmlFor={htmlFor}>
          {label}
        </label>
        {value !== undefined ? <span className="field__value">{value}</span> : null}
      </div>
      {children}
      {hint ? <p className="field__hint">{hint}</p> : null}
    </div>
  );
}
