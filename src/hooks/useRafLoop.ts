import { useEffect, useRef } from 'react';

/**
 * Ejecuta un callback en cada frame mientras `active` sea verdadero.
 * El delta se limita para evitar saltos cuando la pestaña estuvo en segundo plano.
 */
export function useRafLoop(active: boolean, onFrame: (deltaMs: number) => void): void {
  const callbackRef = useRef(onFrame);

  useEffect(() => {
    callbackRef.current = onFrame;
  });

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const delta = Math.min(now - last, 120);
      last = now;
      callbackRef.current(delta);
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);
}
