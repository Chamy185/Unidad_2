import type { ReactNode } from 'react';
import { CheckCircle2, Info, ShieldAlert, TriangleAlert } from 'lucide-react';
import { cx } from '../../lib/cx';

type CalloutTone = 'info' | 'warn' | 'success' | 'danger' | 'neutral';

interface CalloutProps {
  tone?: CalloutTone;
  title?: string;
  children: ReactNode;
  icon?: ReactNode;
}

const toneIcon = {
  info: Info,
  warn: TriangleAlert,
  success: CheckCircle2,
  danger: ShieldAlert,
  neutral: Info,
};

export function Callout({ tone = 'neutral', title, children, icon }: CalloutProps) {
  const Icon = toneIcon[tone];
  return (
    <div className={cx('callout', tone !== 'neutral' && `callout--${tone}`)}>
      {icon ?? <Icon size={15} strokeWidth={2} aria-hidden />}
      <div>
        {title ? <strong className="callout__title">{title}</strong> : null}
        {children}
      </div>
    </div>
  );
}
