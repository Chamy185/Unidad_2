export type Direction = 'SPX' | 'HDX' | 'FDX';
export type DeviceId = 'A' | 'B';
export type LinkDirection = 'forward' | 'reverse';

export interface Packet {
  id: number;
  from: DeviceId;
  to: DeviceId;
  text: string;
  bits: number;
  /** Avance de la animación, de 0 a 1. */
  progress: number;
  /** Duración de la animación en ms. */
  animMs: number;
  /** Duración teórica de la trama en ms (bits / tasa). */
  theoreticalMs: number;
  /** Instante de inicio en el reloj de la simulación. */
  startMs: number;
}

export interface LogEntry {
  id: number;
  from: DeviceId;
  to: DeviceId;
  text: string;
  bits: number;
  startMs: number;
  endMs: number;
  theoreticalMs: number;
  status: 'ok' | 'blocked';
}

export interface RunStats {
  sentAB: number;
  sentBA: number;
  bits: number;
  blocked: number;
  busyMs: number;
  simultaneousMs: number;
  log: LogEntry[];
}

export interface Notice {
  id: number;
  tone: 'warn' | 'info';
  text: string;
}

export const DIRECTION_META: Record<
  Direction,
  { label: string; short: string; tagline: string; description: string; rules: string[] }
> = {
  SPX: {
    label: 'Simplex',
    short: 'SPX',
    tagline: 'Una sola dirección',
    description:
      'El transmisor envía y el receptor únicamente recibe. No existe un canal físico de retorno, por lo que el receptor no puede responder, confirmar ni solicitar retransmisiones.',
    rules: [
      'A transmite hacia B.',
      'B no puede iniciar transmisiones.',
      'La capacidad del enlace se reserva en un solo sentido.',
    ],
  },
  HDX: {
    label: 'Half-duplex',
    short: 'HDX',
    tagline: 'Turnos alternados',
    description:
      'Ambos extremos pueden transmitir y recibir, pero comparten un único canal. Mientras un dispositivo transmite, el otro debe escuchar; el uso del canal se alterna en el tiempo.',
    rules: [
      'Un solo transmisor a la vez.',
      'El canal queda ocupado durante la trama.',
      'La dirección cambia cuando el canal se libera.',
    ],
  },
  FDX: {
    label: 'Full-duplex',
    short: 'FDX',
    tagline: 'Dos canales simultáneos',
    description:
      'El enlace dispone de dos canales independientes, uno por sentido. Ambos dispositivos pueden transmitir y recibir al mismo tiempo sin esperar turno.',
    rules: [
      'Canal A→B y canal B→A independientes.',
      'Transmisión simultánea permitida.',
      'Cada sentido tiene su propia capacidad.',
    ],
  },
};

export const EMPTY_RUN: RunStats = {
  sentAB: 0,
  sentBA: 0,
  bits: 0,
  blocked: 0,
  busyMs: 0,
  simultaneousMs: 0,
  log: [],
};
