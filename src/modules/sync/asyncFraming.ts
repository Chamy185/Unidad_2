import type { Bit } from '../../lib/bits';
import { textToFrames } from '../../lib/bits';

export interface FrameCell {
  kind: 'start' | 'data' | 'stop' | 'idle';
  value: Bit;
  globalIndex: number;
  bitIndex?: number;
}

export interface AsyncFrame {
  char: string;
  code: number;
  cells: FrameCell[];
  startIndex: number;
  endIndex: number;
}

export interface AsyncFraming {
  frames: AsyncFrame[];
  lineBits: Bit[];
  totalBits: number;
  dataBits: number;
  frameBits: number;
  frameOverheadPct: number;
}

/** Construye las tramas asíncronas: inicio + 8 datos + parada + separación. */
export function buildAsyncFraming(
  text: string,
  stopBits: number,
  gapBits: number,
): AsyncFraming {
  const frames: AsyncFrame[] = [];
  let index = 0;

  for (const frame of textToFrames(text)) {
    const cells: FrameCell[] = [];
    cells.push({ kind: 'start', value: 0, globalIndex: index++ });
    frame.bits.forEach((bit, bitIndex) => {
      cells.push({ kind: 'data', value: bit, globalIndex: index++, bitIndex });
    });
    for (let stop = 0; stop < stopBits; stop += 1) {
      cells.push({ kind: 'stop', value: 1, globalIndex: index++ });
    }
    for (let gap = 0; gap < gapBits; gap += 1) {
      cells.push({ kind: 'idle', value: 1, globalIndex: index++ });
    }
    frames.push({
      char: frame.char,
      code: frame.code,
      cells,
      startIndex: cells[0].globalIndex,
      endIndex: index - 1,
    });
  }

  const lineBits = frames.flatMap((frame) => frame.cells.map((cell) => cell.value));
  const frameBits = 1 + 8 + stopBits;
  const dataBits = frames.length * 8;

  return {
    frames,
    lineBits,
    totalBits: index,
    dataBits,
    frameBits,
    frameOverheadPct: frameBits > 0 ? ((frameBits - 8) / frameBits) * 100 : 0,
  };
}
