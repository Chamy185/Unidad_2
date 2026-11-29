import { useEffect, useRef } from 'react';
import type { CharFrame } from '../../lib/bits';
import { cx } from '../../lib/cx';

interface BitMatrixProps {
  frames: CharFrame[];
  mode: 'serial' | 'parallel';
  bitsSent: number;
  charsSent: number;
}

/**
 * Matriz de tramas: cada fila es un carácter y cada columna un bit (D0…D7).
 * La transmisión serie recorre la matriz celda por celda; la paralela envía
 * una fila completa al mismo tiempo.
 */
export function BitMatrix({ frames, mode, bitsSent, charsSent }: BitMatrixProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const activeRowRef = useRef<HTMLDivElement>(null);

  const completed =
    mode === 'serial'
      ? Math.min(Math.floor(bitsSent / 8), frames.length)
      : Math.min(Math.floor(charsSent), frames.length);
  const allDone = frames.length > 0 && completed >= frames.length;
  const currentChar = Math.min(completed, Math.max(frames.length - 1, 0));
  const currentBit = mode === 'serial' ? Math.floor(bitsSent) % 8 : -1;

  useEffect(() => {
    const box = boxRef.current;
    const row = activeRowRef.current;
    if (!box || !row) return;
    box.scrollTop = row.offsetTop - box.clientHeight / 2 + row.offsetHeight / 2;
  }, [currentChar]);

  if (frames.length === 0) {
    return <div className="empty">Escribe un mensaje para generar sus tramas binarias.</div>;
  }

  return (
    <div className="bitmatrix" ref={boxRef}>
      <div className="bitmatrix__grid">
        <div className="bitmatrix__headrow">
          <span className="bitmatrix__corner">CHAR</span>
          {Array.from({ length: 8 }, (_, bit) => (
            <span
              className={cx('bitmatrix__colhead', bit === 0 && 'bitmatrix__colhead--lsb')}
              key={bit}
            >
              D{bit}
            </span>
          ))}
        </div>

        {frames.map((frame) => {
          const isCurrent = frame.index === currentChar && !allDone;
          const isDone = frame.index < completed || allDone;
          return (
            <div
              className={cx('bitmatrix__row', isCurrent && 'bitmatrix__row--active')}
              key={frame.index}
              ref={isCurrent ? activeRowRef : undefined}
            >
              <span className="bitmatrix__rowhead">
                <span className="bitmatrix__char">{frame.char === ' ' ? '␠' : frame.char}</span>
                {String(frame.code).padStart(3, '0')}
              </span>
              {frame.bits.map((bit, bitIndex) => {
                const state = !isCurrent
                  ? isDone
                    ? 'done'
                    : undefined
                  : mode === 'serial'
                    ? bitIndex < currentBit
                      ? 'sent'
                      : bitIndex === currentBit
                        ? 'current'
                        : undefined
                    : 'active';
                return (
                  <span
                    className={cx(
                      'bitmatrix__cell',
                      state === 'done' && 'bitmatrix__cell--done',
                      state === 'sent' && 'bitmatrix__cell--sent',
                      state === 'active' && 'bitmatrix__cell--active',
                      state === 'current' && 'bitmatrix__cell--current',
                    )}
                    key={bitIndex}
                    title={`${frame.char} · D${bitIndex} = ${bit}`}
                  >
                    {bit}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
