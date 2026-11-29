import { useState } from 'react';
import { Lock, Monitor, Send, Server } from 'lucide-react';
import { cx } from '../../lib/cx';
import type { DeviceId } from './types';

interface DeviceCardProps {
  id: DeviceId;
  role: string;
  status: 'idle' | 'tx' | 'rx';
  sent: number;
  received: number;
  canTransmit: boolean;
  blockReason?: string;
  onSend: (text: string) => void;
  maxLength: number;
  defaultText: string;
}

const statusText = {
  tx: 'Transmitiendo',
  rx: 'Recibiendo',
  idle: 'En espera',
};

export function DeviceCard({
  id,
  role,
  status,
  sent,
  received,
  canTransmit,
  blockReason,
  onSend,
  maxLength,
  defaultText,
}: DeviceCardProps) {
  const [text, setText] = useState(defaultText);
  const Icon = id === 'A' ? Monitor : Server;

  const submit = () => {
    const value = text.trim();
    if (!value) return;
    onSend(value);
  };

  return (
    <div
      className={cx(
        'device',
        `device--${id === 'A' ? 'a' : 'b'}`,
        status === 'tx' && 'device--tx',
        status === 'rx' && 'device--rx',
        !canTransmit && status === 'idle' && 'device--blocked',
      )}
    >
      <div className="device__head">
        <span className="device__icon">
          <Icon size={17} strokeWidth={1.9} aria-hidden />
        </span>
        <div>
          <p className="device__name">Dispositivo {id}</p>
          <p className="device__role">{role}</p>
        </div>
      </div>

      <div
        className={cx(
          'device__status',
          status === 'tx' && 'device__status--tx',
          status === 'rx' && 'device__status--rx',
          status === 'idle' && 'device__status--off',
        )}
        aria-live="polite"
      >
        <span
          className={cx(
            'led',
            status === 'tx' && 'led--tx',
            status === 'rx' && 'led--rx',
          )}
        />
        {statusText[status]}
      </div>

      <div className="device__send">
        <input
          className="input"
          value={text}
          maxLength={maxLength}
          placeholder="Mensaje…"
          aria-label={`Mensaje desde el dispositivo ${id}`}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') submit();
          }}
        />
        <button
          type="button"
          className={cx('btn', canTransmit ? 'btn--primary' : 'btn--locked')}
          onClick={submit}
          title={canTransmit ? `Enviar desde ${id}` : blockReason}
        >
          {canTransmit ? <Send size={12} aria-hidden /> : <Lock size={12} aria-hidden />}
          Enviar
        </button>
      </div>

      {!canTransmit && blockReason ? (
        <p className="device__blocked">
          <Lock size={10} aria-hidden />
          {blockReason}
        </p>
      ) : null}

      <div className="device__meta">
        <span>
          TX <b>{sent}</b>
        </span>
        <span>
          RX <b>{received}</b>
        </span>
        <span>{text.length}/{maxLength}</span>
      </div>
    </div>
  );
}
