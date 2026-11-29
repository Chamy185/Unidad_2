import { ArrowLeftRight, Check } from 'lucide-react';
import { cx } from '../../lib/cx';

export interface TimelineEntry {
  id: string;
  direction: 'forward' | 'reverse';
  label: string;
  startMs: number;
  endMs: number;
  live?: boolean;
}

interface ChannelTimelineProps {
  entries: TimelineEntry[];
  nowMs: number;
  forwardLabel: string;
  reverseLabel: string;
  reverseDisabled?: boolean;
}

const STEPS = [500, 1000, 2000, 5000, 10000, 20000, 30000];

export function ChannelTimeline({
  entries,
  nowMs,
  forwardLabel,
  reverseLabel,
  reverseDisabled,
}: ChannelTimelineProps) {
  const lastEnd = entries.reduce((max, entry) => Math.max(max, entry.endMs), 0);
  const span = Math.max(nowMs, lastEnd, 2500) * 1.06;
  const step = STEPS.find((candidate) => span / candidate <= 6) ?? STEPS[STEPS.length - 1];
  const ticks: number[] = [];
  for (let t = 0; t <= span; t += step) ticks.push(t);

  const rows: Array<{ key: 'forward' | 'reverse'; label: string; disabled?: boolean }> = [
    { key: 'forward', label: forwardLabel },
    { key: 'reverse', label: reverseLabel, disabled: reverseDisabled },
  ];

  return (
    <div className="timeline">
      <div className="timeline__rows">
        {rows.map((row) => {
          const rowEntries = entries.filter((entry) => entry.direction === row.key);
          return (
            <div className="timeline__row" key={row.key}>
              <span className="timeline__label">{row.label}</span>
              <div className="timeline__track">
                <div className="timeline__grid" aria-hidden>
                  {ticks.map((tick) => (
                    <span
                      className="timeline__tick"
                      key={tick}
                      style={{ left: `${(tick / span) * 100}%` }}
                    />
                  ))}
                  <span className="timeline__now" style={{ left: `${(nowMs / span) * 100}%` }} />
                </div>
                {row.disabled ? (
                  <div className="timeline__empty">Sin canal de retorno en este sentido</div>
                ) : rowEntries.length === 0 ? (
                  <div className="timeline__empty">Sin transmisiones registradas</div>
                ) : (
                  rowEntries.map((entry) => {
                    const width = Math.max(((entry.endMs - entry.startMs) / span) * 100, 0.7);
                    return (
                      <span
                        key={entry.id}
                        className={cx(
                          'timeline__bar',
                          entry.direction === 'reverse' && 'timeline__bar--reverse',
                          entry.live && 'timeline__bar--live',
                        )}
                        style={{
                          left: `${(entry.startMs / span) * 100}%`,
                          width: `${width}%`,
                        }}
                        title={`${entry.label} · ${(entry.endMs - entry.startMs).toFixed(0)} ms`}
                      >
                        {entry.label}
                      </span>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="timeline__axis" aria-hidden>
        {ticks.map((tick) => (
          <span key={tick} style={{ left: `${(tick / span) * 100}%` }}>
            {tick === 0 ? '0 s' : `${(tick / 1000).toFixed(tick % 1000 === 0 ? 0 : 1)} s`}
          </span>
        ))}
      </div>

      <div className="inline text-xs muted">
        <ArrowLeftRight size={12} aria-hidden />
        <span>
          Escala temporal de la animación. Cada barra representa una transmisión completa.
        </span>
        {entries.length > 0 ? (
          <span className="inline" style={{ marginLeft: 'auto' }}>
            <Check size={12} className="tick" aria-hidden /> {entries.length} registro
            {entries.length === 1 ? '' : 's'}
          </span>
        ) : null}
      </div>
    </div>
  );
}
