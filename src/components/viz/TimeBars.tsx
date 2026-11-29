import { cx } from '../../lib/cx';

export interface BarItem {
  label: string;
  value: number;
  display: string;
  tone?: 'accent' | 'blue' | 'violet' | 'amber';
}

interface TimeBarsProps {
  items: BarItem[];
  ariaLabel?: string;
}

/** Barras comparativas normalizadas al valor máximo. */
export function TimeBars({ items, ariaLabel }: TimeBarsProps) {
  const max = Math.max(...items.map((item) => item.value), 0.000001);
  return (
    <div className="bars" role="img" aria-label={ariaLabel}>
      {items.map((item) => (
        <div className="bar-row" key={item.label}>
          <span className="bar-row__label">{item.label}</span>
          <div className="bar-row__track">
            <div
              className={cx('bar-row__fill', item.tone && `bar-row__fill--${item.tone}`)}
              style={{ width: `${Math.max((item.value / max) * 100, 1.5)}%` }}
            />
          </div>
          <span className="bar-row__value">{item.display}</span>
        </div>
      ))}
    </div>
  );
}
