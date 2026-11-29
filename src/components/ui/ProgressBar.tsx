import { cx } from '../../lib/cx';

interface ProgressBarProps {
  value: number;
  label?: string;
  valueLabel?: string;
  tone?: 'accent' | 'blue' | 'violet';
}

export function ProgressBar({ value, label, valueLabel, tone = 'accent' }: ProgressBarProps) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <div>
      {label || valueLabel ? (
        <div className="progress-row">
          <span>{label}</span>
          <strong>{valueLabel ?? `${safe.toFixed(0)} %`}</strong>
        </div>
      ) : null}
      <div
        className="progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(safe)}
        aria-label={label ?? 'Progreso'}
      >
        <div
          className={cx('progress__fill', tone !== 'accent' && `progress__fill--${tone}`)}
          style={{ width: `${safe}%` }}
        />
      </div>
    </div>
  );
}
