import type { CharFrame } from '../../lib/bits';
import { cx } from '../../lib/cx';

interface ParallelChannelProps {
  frame: CharFrame | null;
  frac: number;
  charIndex: number;
  totalChars: number;
}

/** Canal paralelo: una línea por bit, todos los bits del carácter avanzan juntos. */
export function ParallelChannel({ frame, frac, charIndex, totalChars }: ParallelChannelProps) {
  return (
    <div className="channel">
      <div className="channel__head">
        <span className="endpoint">
          <span className="endpoint__dot" /> TX
        </span>
        <span className="badge badge--accent">8 líneas · simultáneo</span>
        <span className="endpoint endpoint--rx">
          RX <span className="endpoint__dot" />
        </span>
      </div>

      <div className="lanes">
        {Array.from({ length: 8 }, (_, bitIndex) => {
          const bit = frame?.bits[bitIndex] ?? 0;
          return (
            <div
              className={cx('lane-row', frame && 'lane-row--active')}
              key={bitIndex}
            >
              <span className="lane-row__label">
                D{bitIndex}
                {bitIndex === 0 ? ' · LSB' : ''}
              </span>
              <div className="rail">
                <div className="rail__line" />
                {frame ? (
                  <div
                    className={cx(
                      'rail__packet',
                      bit === 1 ? 'rail__packet--one' : 'rail__packet--zero',
                    )}
                    style={{ left: `calc(${(frac * 100).toFixed(3)}% + ${(14 - 28 * frac).toFixed(2)}px)` }}
                  >
                    {bit}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <div className="inline text-xs muted mt-8" style={{ justifyContent: 'space-between' }}>
        <span className="mono">
          Carácter {frame ? Math.min(charIndex + 1, totalChars) : 0} de {totalChars}
        </span>
        <span className="mono">8 bits en paralelo por unidad de tiempo</span>
      </div>
    </div>
  );
}
