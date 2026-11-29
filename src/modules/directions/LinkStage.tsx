import { Ban, Radio } from 'lucide-react';
import { cx } from '../../lib/cx';
import type { Direction, Packet } from './types';

interface LinkStageProps {
  mode: Direction;
  packets: Packet[];
}

interface LaneConfig {
  key: string;
  top: number;
  reverse: boolean;
  label: string;
  labelSide: 'left' | 'right' | 'center';
  packets: Packet[];
}

export function LinkStage({ mode, packets }: LinkStageProps) {
  const forward = packets.filter((packet) => packet.from === 'A');
  const reverse = packets.filter((packet) => packet.from === 'B');
  const activeFrom = packets[0]?.from;

  let lanes: LaneConfig[];

  if (mode === 'FDX') {
    lanes = [
      {
        key: 'forward',
        top: 32,
        reverse: false,
        label: 'CANAL 1 · A → B',
        labelSide: 'left',
        packets: forward,
      },
      {
        key: 'reverse',
        top: 68,
        reverse: true,
        label: 'CANAL 2 · B → A',
        labelSide: 'right',
        packets: reverse,
      },
    ];
  } else {
    lanes = [
      {
        key: 'shared',
        top: 50,
        reverse: activeFrom === 'B',
        label:
          mode === 'SPX'
            ? 'A → B · UNIDIRECCIONAL'
            : activeFrom
              ? `${activeFrom} → ${activeFrom === 'A' ? 'B' : 'A'} · CANAL OCUPADO`
              : 'A ⇄ B · CANAL COMPARTIDO',
        labelSide: 'center',
        packets,
      },
    ];
  }

  return (
    <div className="link" aria-label={`Enlace de datos, modo ${mode}`}>
      <span className="link__badge">
        <span className={cx('led', packets.length > 0 && 'led--ok')} />
        {mode === 'FDX' ? '2 canales' : '1 canal'} · {mode}
      </span>

      {lanes.map((lane) => (
        <div
          className={cx(
            'lane',
            lane.packets.length > 0 && 'lane--active',
            lane.reverse && 'lane--reverse',
          )}
          key={lane.key}
          style={{ top: `${lane.top}%` }}
        >
          <span className={cx('lane__label', `lane__label--${lane.labelSide === 'left' ? 'l' : lane.labelSide === 'right' ? 'r' : 'center'}`)}>
            {lane.label}
          </span>
          <div className="lane__rail" />
          <div className="lane__glow" />
          {lane.packets.map((packet) => {
            const position = lane.reverse ? 1 - packet.progress : packet.progress;
            return (
              <div
                className={cx('packet', lane.reverse && 'packet--reverse')}
                key={packet.id}
                style={{ left: `${position * 100}%` }}
              >
                <span className="packet__text">{packet.text}</span>
                <span className="packet__bits">{packet.bits} b</span>
              </div>
            );
          })}
        </div>
      ))}

      {lanes.map((lane) => (
        <div className="link__ports" key={`ports-${lane.key}`} aria-hidden>
          <span className="link__port link__port--l" style={{ top: `${lane.top}%` }} />
          <span className="link__port link__port--r" style={{ top: `${lane.top}%` }} />
        </div>
      ))}

      {packets.length === 0 ? (
        <span className="link__idle">
          <Radio size={12} style={{ marginRight: 6 }} aria-hidden />
          Canal inactivo
        </span>
      ) : null}

      {mode === 'SPX' ? (
        <span className="link__simplex-note">
          <Ban size={10} aria-hidden />
          Sin retorno
        </span>
      ) : null}
    </div>
  );
}
