import { useEffect, useRef } from 'react';
import type { Bit } from '../../lib/bits';

interface BitWaveformProps {
  bits: Bit[];
  cursor?: number;
  height?: number;
  cellWidth?: number;
  tone?: 'accent' | 'blue';
}

/**
 * Representación de la señal digital (niveles 0/1) con un cursor de avance.
 * Se dibuja con un ancho proporcional al número de bits y se desplaza
 * automáticamente para mantener visible el bit actual.
 */
export function BitWaveform({ bits, cursor, height = 56, cellWidth = 16, tone = 'accent' }: BitWaveformProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const totalWidth = Math.max(bits.length, 1) * cellWidth;
  const high = 10;
  const low = height - 12;
  const level = (bit: Bit) => (bit ? high : low);

  useEffect(() => {
    const box = scrollRef.current;
    if (!box || cursor === undefined) return;
    const x = cursor * cellWidth;
    const visibleLeft = box.scrollLeft;
    const visibleRight = visibleLeft + box.clientWidth;
    if (x < visibleLeft + 32 || x > visibleRight - 32) {
      box.scrollLeft = Math.max(0, x - box.clientWidth / 2);
    }
  }, [cursor, cellWidth]);

  if (bits.length === 0) {
    return (
      <div className="wave">
        <div className="wave__empty">Sin datos: introduce un mensaje para generar la señal.</div>
      </div>
    );
  }

  let line = `M 0 ${level(bits[0])}`;
  for (let i = 0; i < bits.length; i += 1) {
    line += ` H ${(i + 1) * cellWidth}`;
    if (i + 1 < bits.length) {
      line += ` V ${level(bits[i + 1])}`;
    }
  }
  const area = `${line} L ${totalWidth} ${height} L 0 ${height} Z`;
  const color = tone === 'blue' ? 'var(--blue)' : 'var(--accent)';

  return (
    <div className="wave">
      <div className="wave__scroll" ref={scrollRef}>
        <svg
          width={totalWidth}
          height={height}
          role="img"
          aria-label={`Señal digital de ${bits.length} bits`}
        >
          <rect x={0} y={0} width={totalWidth} height={height} fill="#080f15" />
          {bits.map((_, index) => (
            <line
              key={index}
              x1={index * cellWidth}
              y1={0}
              x2={index * cellWidth}
              y2={height}
              stroke={index % 8 === 0 ? 'rgba(120,170,200,0.16)' : 'rgba(120,170,200,0.055)'}
              strokeWidth={1}
            />
          ))}
          <line x1={0} y1={high} x2={totalWidth} y2={high} stroke="rgba(120,170,200,0.09)" strokeDasharray="3 5" />
          <line x1={0} y1={low} x2={totalWidth} y2={low} stroke="rgba(120,170,200,0.09)" strokeDasharray="3 5" />
          <path d={area} fill={color} opacity={0.07} />
          <path d={line} fill="none" stroke={color} strokeWidth={1.6} strokeLinejoin="miter" />
          {cursor !== undefined ? (
            <>
              <line
                x1={cursor * cellWidth}
                y1={0}
                x2={cursor * cellWidth}
                y2={height}
                stroke="#ffffff"
                strokeWidth={1}
                opacity={0.55}
              />
              <circle cx={cursor * cellWidth} cy={level(bits[Math.floor(cursor)] ?? 0)} r={3} fill={color} />
            </>
          ) : null}
        </svg>
      </div>
      <div className="wave__caption">
        <span>Nivel de línea · 0 / 1</span>
        <span>
          {bits.length} bits · {Math.ceil(bits.length / 8)} bytes
        </span>
      </div>
    </div>
  );
}
