import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

type StatTone = 'default' | 'accent' | 'blue' | 'amber' | 'violet';

interface StatProps {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: string;
  tone?: StatTone;
}

export function Stat({ label, value, unit, hint, tone = 'default' }: StatProps) {
  return (
    <div className="stat">
      <span className="stat__label">{label}</span>
      <span className={cx('stat__value', tone !== 'default' && `stat__value--${tone}`)}>
        {value}
        {unit ? <span className="stat__unit">{unit}</span> : null}
      </span>
      {hint ? <span className="stat__hint">{hint}</span> : null}
    </div>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="stat-grid">{children}</div>;
}
