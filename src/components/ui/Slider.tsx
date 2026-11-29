import type { CSSProperties } from 'react';
import { Field } from './Field';
import { formatNumber } from '../../lib/format';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
  hint?: string;
  minLabel?: string;
  maxLabel?: string;
  disabled?: boolean;
  id?: string;
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
  hint,
  minLabel,
  maxLabel,
  disabled,
  id,
}: SliderProps) {
  const percent = max === min ? 0 : ((value - min) / (max - min)) * 100;
  const style = { '--fill': `${percent}%` } as CSSProperties;
  const sliderId = id ?? `slider-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  return (
    <Field label={label} value={format ? format(value) : formatNumber(value)} htmlFor={sliderId} hint={hint}>
      <input
        id={sliderId}
        className="slider"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        style={style}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {minLabel || maxLabel ? (
        <div className="slider-scale">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      ) : null}
    </Field>
  );
}
