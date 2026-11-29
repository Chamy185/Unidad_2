import type { Direction } from '../../modules/directions/types';

interface DirectionDiagramProps {
  mode: Direction;
}

function Node({ x, label }: { x: number; label: string }) {
  return (
    <>
      <rect className="d-node" x={x - 9} y={9} width={18} height={16} rx={3} />
      <text x={x} y={21} textAnchor="middle">
        {label}
      </text>
    </>
  );
}

function Arrow({
  x1,
  x2,
  y,
  blue,
  dashed,
}: {
  x1: number;
  x2: number;
  y: number;
  blue?: boolean;
  dashed?: boolean;
}) {
  const head = x2 > x1 ? -1 : 1;
  return (
    <g>
      <line
        className={`d-arrow${blue ? ' d-arrow--blue' : ''}${dashed ? ' d-arrow--muted' : ''}`}
        x1={x1}
        y1={y}
        x2={x2}
        y2={y}
      />
      <polygon
        points={`${x2},${y} ${x2 + head * 4},${y - 2.5} ${x2 + head * 4},${y + 2.5}`}
        fill={blue ? 'var(--blue)' : dashed ? '#3b5062' : 'var(--accent)'}
      />
    </g>
  );
}

/** Diagrama esquemático del sentido de transmisión. */
export function DirectionDiagram({ mode }: DirectionDiagramProps) {
  return (
    <svg className="dir-diagram" viewBox="0 0 120 34" aria-hidden>
      <Node x={12} label="A" />
      <Node x={108} label="B" />
      {mode === 'SPX' ? <Arrow x1={23} x2={97} y={17} /> : null}
      {mode === 'HDX' ? (
        <>
          <Arrow x1={23} x2={97} y={13} />
          <Arrow x1={97} x2={23} y={21} dashed />
        </>
      ) : null}
      {mode === 'FDX' ? (
        <>
          <Arrow x1={23} x2={97} y={12} />
          <Arrow x1={97} x2={23} y={22} blue />
        </>
      ) : null}
    </svg>
  );
}
