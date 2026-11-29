import { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import type { AsyncFrame } from './asyncFraming';
import { cx } from '../../lib/cx';

interface AsyncFrameStripProps {
  frames: AsyncFrame[];
  cursor: number;
}

function labelFor(cell: AsyncFrame['cells'][number]): string {
  if (cell.kind === 'start') return 'S';
  if (cell.kind === 'stop') return 'P';
  if (cell.kind === 'idle') return '·';
  return `D${cell.bitIndex ?? 0}`;
}

/** Tira de tramas asíncronas con el bit actual resaltado. */
export function AsyncFrameStrip({ frames, cursor }: AsyncFrameStripProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const activeIndex = frames.findIndex(
    (frame) => cursor >= frame.startIndex && cursor <= frame.endIndex,
  );

  useEffect(() => {
    const box = boxRef.current;
    const card = cardRef.current;
    if (!box || !card) return;
    if (card.offsetLeft < box.scrollLeft || card.offsetLeft + card.offsetWidth > box.scrollLeft + box.clientWidth) {
      box.scrollLeft = Math.max(0, card.offsetLeft - 16);
    }
  }, [activeIndex]);

  if (frames.length === 0) {
    return <div className="empty">Escribe un mensaje para construir las tramas asíncronas.</div>;
  }

  return (
    <div className="frame-strip" ref={boxRef}>
      {frames.map((frame, index) => {
        const isActive = index === activeIndex;
        const isDone = cursor > frame.endIndex;
        return (
          <div
            className={cx(
              'frame-card',
              isActive && 'frame-card--active',
              isDone && 'frame-card--done',
            )}
            key={frame.startIndex}
            ref={isActive ? cardRef : undefined}
          >
            <div className="frame-card__head">
              <span className="frame-card__char">
                {frame.char === ' ' ? '␠' : frame.char}
              </span>
              <span>
                #{index + 1} · {String(frame.code).padStart(3, '0')}
              </span>
              {isDone ? <Check size={10} className="tick" aria-hidden /> : null}
            </div>
            <div className="frame-card__bits">
              {frame.cells.map((cell) => (
                <div
                  className={cx(
                    'framebit',
                    `framebit--${cell.kind}`,
                    cell.globalIndex === cursor && 'framebit--current',
                  )}
                  key={cell.globalIndex}
                  title={`${cell.kind} · bit ${cell.value}`}
                >
                  <span className="framebit__cell">{cell.value}</span>
                  <span className="framebit__label">{labelFor(cell)}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
