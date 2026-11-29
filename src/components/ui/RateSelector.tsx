import { cx } from '../../lib/cx';
import { formatBitrate } from '../../lib/format';

interface RateSelectorProps {
  value: number;
  onChange: (value: number) => void;
  options?: number[];
  label?: string;
}

/** Selector de tasa de bits nominal (bps) para los experimentos. */
export function RateSelector({
  value,
  onChange,
  options = [1200, 2400, 4800, 9600],
  label = 'Tasa de transmisión',
}: RateSelectorProps) {
  return (
    <div className="field">
      <div className="field__top">
        <span className="field__label">{label}</span>
        <span className="field__value">{formatBitrate(value)}</span>
      </div>
      <div className="rate-options" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className={cx('rate-option', option === value && 'rate-option--active')}
            onClick={() => onChange(option)}
            aria-pressed={option === value}
            title={`${formatBitrate(option)} (${option} bits por segundo)`}
          >
            {option >= 1000 ? `${option / 1000}k` : option}
            <small>bps</small>
          </button>
        ))}
      </div>
      <p className="field__hint">
        Tasa nominal constante: se usa para calcular el tiempo teórico de cada trama.
      </p>
    </div>
  );
}
