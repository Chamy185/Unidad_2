import { cx } from '../../lib/cx';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  sub?: string;
  disabled?: boolean;
  title?: string;
}

interface SegmentedProps<T extends string> {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  large?: boolean;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  large,
}: SegmentedProps<T>) {
  return (
    <div className={cx('segmented', large && 'segmented--lg')} role="group" aria-label={ariaLabel}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={cx('segmented__item', option.value === value && 'segmented__item--active')}
          onClick={() => onChange(option.value)}
          disabled={option.disabled}
          title={option.title}
          aria-pressed={option.value === value}
        >
          <span>{option.label}</span>
          {option.sub ? <small>{option.sub}</small> : null}
        </button>
      ))}
    </div>
  );
}
