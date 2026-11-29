import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

type BadgeTone = 'neutral' | 'accent' | 'blue' | 'violet' | 'amber' | 'rose';

export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={cx('badge', tone !== 'neutral' && `badge--${tone}`)}>{children}</span>;
}
