/**
 * Codificación de texto a bits.
 *
 * NetLab usa una codificación de 8 bits por carácter (ISO-8859-1) para que
 * cada carácter corresponda exactamente con una trama de 8 bits y las
 * comparaciones entre modos sean directas. Los caracteres fuera de ese
 * repertorio se sustituyen por "?".
 */

export type Bit = 0 | 1;

export interface CharFrame {
  index: number;
  char: string;
  code: number;
  /** Bits en orden de transmisión: D0 (LSB) primero. */
  bits: Bit[];
}

export const MAX_SAFE_CODE = 0xff;

/** Normaliza el texto de entrada: sin saltos de línea, sin caracteres fuera de ISO-8859-1. */
export function sanitizeText(raw: string, maxChars: number): string {
  const normalized = raw.replace(/[\r\n\t]+/g, ' ');
  const chars = Array.from(normalized).slice(0, maxChars);
  return chars
    .map((ch) => {
      const code = ch.codePointAt(0) ?? 63;
      return code <= MAX_SAFE_CODE ? ch : '?';
    })
    .join('');
}

/** Convierte un carácter a 8 bits, con el bit menos significativo primero. */
export function charToBits(char: string, width = 8): Bit[] {
  const code = char.codePointAt(0) ?? 0x3f;
  const safe = code > MAX_SAFE_CODE ? 0x3f : code;
  const bits: Bit[] = [];
  for (let i = 0; i < width; i += 1) {
    bits.push(((safe >> i) & 1) as Bit);
  }
  return bits;
}

/** Construye las tramas de 8 bits de un texto. */
export function textToFrames(text: string): CharFrame[] {
  return Array.from(text).map((char, index) => {
    const code = Math.min(char.codePointAt(0) ?? 0x3f, MAX_SAFE_CODE);
    return { index, char, code, bits: charToBits(char) };
  });
}

/** Aplana las tramas en una secuencia continua de bits. */
export function framesToBits(frames: CharFrame[]): Bit[] {
  return frames.flatMap((frame) => frame.bits);
}

/** Agrupa bits en bytes (8 bits) y los representa en hexadecimal. */
export function bitsToHex(bits: Bit[]): string {
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    let value = 0;
    for (let b = 0; b < 8; b += 1) {
      value |= bits[i + b] << b;
    }
    bytes.push(value);
  }
  return bytes.map((byte) => byte.toString(16).toUpperCase().padStart(2, '0')).join(' ');
}

/** Convierte una lista de bits en una cadena legible, con separador opcional. */
export function bitsToString(bits: Bit[], separator = ''): string {
  return bits.join(separator);
}

/** Convierte bits (8 por carácter) a texto, deteniéndose en el último byte completo. */
export function bitsToText(bits: Bit[]): string {
  let out = '';
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    let value = 0;
    for (let b = 0; b < 8; b += 1) {
      value |= bits[i + b] << b;
    }
    out += String.fromCharCode(value);
  }
  return out;
}

/** Rellena con ceros hasta el siguiente múltiplo de `blockSize`. */
export function padBits(bits: Bit[], blockSize: number): Bit[] {
  if (blockSize <= 0) return bits.slice();
  const remainder = bits.length % blockSize;
  if (remainder === 0) return bits.slice();
  return [...bits, ...Array<Bit>(blockSize - remainder).fill(0)];
}

/** Divide una secuencia de bits en bloques del tamaño indicado. */
export function chunkBits(bits: Bit[], size: number): Bit[][] {
  const chunks: Bit[][] = [];
  for (let i = 0; i < bits.length; i += size) {
    chunks.push(bits.slice(i, i + size));
  }
  return chunks;
}

/** Devuelve el patrón de preámbulo de sincronización (0xAA = 10101010). */
export function preambleBits(byteCount: number): Bit[] {
  const bits: Bit[] = [];
  for (let i = 0; i < byteCount * 8; i += 1) {
    bits.push((i % 2 === 0 ? 1 : 0) as Bit);
  }
  return bits;
}
