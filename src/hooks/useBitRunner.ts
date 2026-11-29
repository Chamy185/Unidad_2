import { useEffect, useState } from 'react';
import { useRafLoop } from './useRafLoop';

/**
 * Motor de avance bit a bit para los experimentos de sincronización.
 * `units` representa bits (puede ser fraccionario) y `resetKey` reinicia
 * el experimento cuando cambia la configuración que define la trama.
 */
export function useBitRunner(totalUnits: number, bitDurationMs: number, resetKey: string) {
  const [units, setUnits] = useState(0);
  const [running, setRunning] = useState(false);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    setRunning(false);
    setUnits(0);
    setComplete(false);
  }, [resetKey]);

  useEffect(() => {
    if (running && totalUnits > 0 && units >= totalUnits) {
      setRunning(false);
      setComplete(true);
    }
  }, [units, running, totalUnits]);

  useRafLoop(running, (dt) => {
    setUnits((previous) => Math.min(totalUnits, previous + dt / Math.max(1, bitDurationMs)));
  });

  const start = () => {
    if (totalUnits <= 0) return;
    if (complete) {
      setUnits(0);
      setComplete(false);
    }
    setRunning(true);
  };

  const pause = () => setRunning(false);

  const reset = () => {
    setRunning(false);
    setUnits(0);
    setComplete(false);
  };

  return { units, running, complete, start, pause, reset };
}
