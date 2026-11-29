import type { Bit } from '../../lib/bits';
import { cx } from '../../lib/cx';

interface SerialChannelProps {
  bit: Bit;
  index: number;
  total: number;
  frac: number;
}

/** Canal serie: un único conductor por el que viaja un bit a la vez. */
export function SerialChannel({ bit, index, total, frac }: SerialChannelProps) {
  const position = frac * 100;

  return (
    <div className="channel">
      <div className="channel__head">
        <span className="endpoint">
          <span className="endpoint__dot" /> TX
        </span>
        <span className="badge badge--blue">1 línea · secuencial</span>
        <span className="endpoint endpoint--rx">
          RX <span className="endpoint__dot" />
        </span>
      </div>

      <div className="rail">
        <div className="rail__line" />
        <span className="rail__cursor" style={{ left: `${position}%` }} />
        <div
          className={cx('rail__packet', bit === 1 ? 'rail__packet--one' : 'rail__packet--zero')}
          style={{ left: `calc(${(frac * 100).toFixed(3)}% + ${(18 - 36 * frac).toFixed(2)}px)` }}
          title={`Bit D${index % 8} = ${bit}`}
        >
          {bit}
        </div>
      </div>

      <div className="inline text-xs muted" style={{ justifyContent: 'space-between' }}>
        <span className="mono">Bit {Math.min(index + 1, total)} de {total}</span>
        <span className="mono">
          {index % 8 === 0 ? 'inicio de carácter' : `D${index % 8} del carácter ${Math.floor(index / 8) + 1}`}
        </span>
      </div>
    </div>
  );
}
