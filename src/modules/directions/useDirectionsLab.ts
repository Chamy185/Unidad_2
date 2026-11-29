import { useReducer } from 'react';
import { EMPTY_RUN } from './types';
import type { DeviceId, Direction, LogEntry, Notice, Packet, RunStats } from './types';

interface State {
  mode: Direction;
  packets: Packet[];
  clockMs: number;
  nextId: number;
  runs: Record<Direction, RunStats>;
  notice: Notice | null;
}

type Action =
  | { type: 'set-mode'; mode: Direction }
  | {
      type: 'send';
      from: DeviceId;
      text: string;
      bits: number;
      animMs: number;
      theoreticalMs: number;
    }
  | { type: 'tick'; dt: number }
  | { type: 'reset' }
  | { type: 'dismiss-notice'; id: number };

function freshRuns(): Record<Direction, RunStats> {
  return {
    SPX: { ...EMPTY_RUN, log: [] },
    HDX: { ...EMPTY_RUN, log: [] },
    FDX: { ...EMPTY_RUN, log: [] },
  };
}

const initialState: State = {
  mode: 'SPX',
  packets: [],
  clockMs: 0,
  nextId: 1,
  runs: freshRuns(),
  notice: null,
};

function withBlockedAttempt(
  state: State,
  from: DeviceId,
  to: DeviceId,
  text: string,
  reason: string,
): State {
  const run = state.runs[state.mode];
  const entry: LogEntry = {
    id: state.nextId,
    from,
    to,
    text,
    bits: 0,
    startMs: state.clockMs,
    endMs: state.clockMs,
    theoreticalMs: 0,
    status: 'blocked',
  };
  return {
    ...state,
    nextId: state.nextId + 1,
    runs: {
      ...state.runs,
      [state.mode]: {
        ...run,
        blocked: run.blocked + 1,
        log: [entry, ...run.log].slice(0, 80),
      },
    },
    notice: { id: state.nextId, tone: 'warn', text: reason },
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'set-mode': {
      if (action.mode === state.mode) return state;
      return { ...state, mode: action.mode, packets: [], notice: null };
    }

    case 'send': {
      const { from, text, bits, animMs, theoreticalMs } = action;
      const to: DeviceId = from === 'A' ? 'B' : 'A';
      const busy = state.packets.some((packet) => packet.from === from);
      const anyBusy = state.packets.length > 0;

      if (state.mode === 'SPX' && from === 'B') {
        return withBlockedAttempt(
          state,
          from,
          to,
          text,
          'Simplex: B no dispone de canal de retorno. Solo el transmisor A puede enviar datos.',
        );
      }

      if (state.mode === 'SPX' && anyBusy) {
        return withBlockedAttempt(
          state,
          from,
          to,
          text,
          'Simplex: el canal está ocupado por la trama en curso. Espera a que llegue al receptor.',
        );
      }

      if (state.mode === 'HDX' && anyBusy) {
        const active = state.packets[0];
        return withBlockedAttempt(
          state,
          from,
          to,
          text,
          `Half-duplex: el canal está ocupado por ${active.from}→${active.to}. Espera a que termine la transmisión para tomar el turno.`,
        );
      }

      if (state.mode === 'FDX' && busy) {
        return withBlockedAttempt(
          state,
          from,
          to,
          text,
          `Full-duplex: el canal ${from}→${to} ya está ocupado. El sentido contrario sigue disponible.`,
        );
      }

      const packet: Packet = {
        id: state.nextId,
        from,
        to,
        text,
        bits,
        progress: 0,
        animMs,
        theoreticalMs,
        startMs: state.clockMs,
      };

      return {
        ...state,
        nextId: state.nextId + 1,
        packets: [...state.packets, packet],
        notice: null,
      };
    }

    case 'tick': {
      if (state.packets.length === 0) return state;

      const dt = action.dt;
      const finished: Packet[] = [];
      const pending: Packet[] = [];

      for (const packet of state.packets) {
        const progress = packet.progress + dt / packet.animMs;
        if (progress >= 1) {
          finished.push({ ...packet, progress: 1 });
        } else {
          pending.push({ ...packet, progress });
        }
      }

      const nextClock = state.clockMs + dt;
      const bothDirections =
        state.packets.some((packet) => packet.from === 'A') &&
        state.packets.some((packet) => packet.from === 'B');

      let run = state.runs[state.mode];
      run = {
        ...run,
        busyMs: run.busyMs + dt,
        simultaneousMs: run.simultaneousMs + (bothDirections ? dt : 0),
      };

      if (finished.length > 0) {
        const entries: LogEntry[] = finished.map((packet) => ({
          id: packet.id,
          from: packet.from,
          to: packet.to,
          text: packet.text,
          bits: packet.bits,
          startMs: packet.startMs,
          endMs: packet.startMs + packet.animMs,
          theoreticalMs: packet.theoreticalMs,
          status: 'ok',
        }));

        const bits = finished.reduce((sum, packet) => sum + packet.bits, 0);
        const sentAB = finished.filter((packet) => packet.from === 'A').length;
        const sentBA = finished.filter((packet) => packet.from === 'B').length;

        run = {
          ...run,
          bits: run.bits + bits,
          sentAB: run.sentAB + sentAB,
          sentBA: run.sentBA + sentBA,
          log: [...entries.reverse(), ...run.log].slice(0, 80),
        };
      }

      return {
        ...state,
        clockMs: nextClock,
        packets: pending,
        runs: { ...state.runs, [state.mode]: run },
      };
    }

    case 'reset':
      return {
        ...initialState,
        runs: freshRuns(),
        nextId: state.nextId,
      };

    case 'dismiss-notice':
      if (!state.notice || state.notice.id !== action.id) return state;
      return { ...state, notice: null };

    default:
      return state;
  }
}

export function useDirectionsLab() {
  return useReducer(reducer, initialState);
}

export type DirectionsLabState = State;
export type DirectionsLabAction = Action;
