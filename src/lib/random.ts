/**
 * Generador pseudoaleatorio determinista (mulberry32).
 *
 * Se usa para inyectar una perturbación de temporización reproducible en el
 * experimento isócrono: con la misma semilla, el estudiante obtiene siempre
 * la misma secuencia y puede comparar configuraciones sin ambigüedad.
 */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Desviaciones de temporización (en ms) para una secuencia de paquetes.
 * Los valores se distribuyen uniformemente en [-jitter, +jitter] y se
 * limitan para que el instante de envío nunca sea negativo.
 */
export function jitterSequence(count: number, jitterMs: number, seed = 20261): number[] {
  if (jitterMs <= 0) return Array<number>(count).fill(0);
  const random = createSeededRandom(seed);
  return Array.from({ length: count }, () => (random() * 2 - 1) * jitterMs);
}
