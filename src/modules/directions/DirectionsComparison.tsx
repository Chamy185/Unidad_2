import { ArrowLeftRight, ArrowRight, Check, Gauge, Timer } from 'lucide-react';
import { DirectionDiagram } from '../../components/viz/DirectionDiagram';
import { formatMs } from '../../lib/format';
import { DIRECTION_META } from './types';
import type { Direction, RunStats } from './types';
import { cx } from '../../lib/cx';

interface DirectionsComparisonProps {
  runs: Record<Direction, RunStats>;
  active: Direction;
}

const MODES: Direction[] = ['SPX', 'HDX', 'FDX'];

export function DirectionsComparison({ runs, active }: DirectionsComparisonProps) {
  return (
    <div>
      <div className="dir-grid">
        {MODES.map((mode) => {
          const meta = DIRECTION_META[mode];
          const run = runs[mode];
          const delivered = run.sentAB + run.sentBA;
          return (
            <div className={cx('dir-card', mode === active && 'dir-card--active')} key={mode}>
              <div className="dir-card__head">
                <span className="dir-card__name">
                  {meta.short} · {meta.label}
                </span>
                {mode === active ? <span className="badge badge--accent">en uso</span> : null}
              </div>
              <DirectionDiagram mode={mode} />
              <p className="dir-card__desc">{meta.tagline}</p>
              <div className="inline text-xs muted mt-8" style={{ gap: 12 }}>
                <span>
                  <Check size={11} className="tick" aria-hidden /> {delivered} entregado
                  {delivered === 1 ? '' : 's'}
                </span>
                <span>{run.blocked} bloqueo{run.blocked === 1 ? '' : 's'}</span>
                {mode === 'FDX' ? <span>{formatMs(run.simultaneousMs)} simultáneo</span> : null}
              </div>
            </div>
          );
        })}
      </div>

      <div className="table-wrap mt-16">
        <table className="table">
          <thead>
            <tr>
              <th>Sentido</th>
              <th>Direcciones</th>
              <th>Simultaneidad</th>
              <th>Control de turno</th>
              <th>Ejemplo de uso</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>Simplex (SPX)</strong>
              </td>
              <td>Una (A → B)</td>
              <td>
                <span className="cross">No aplica</span>
              </td>
              <td>No requiere</td>
              <td>Telemetría de sensores hacia una estación receptora.</td>
            </tr>
            <tr>
              <td>
                <strong>Half-duplex (HDX)</strong>
              </td>
              <td>Dos, alternadas</td>
              <td>
                <span className="cross">No</span>
              </td>
              <td>Necesario: un solo transmisor a la vez</td>
              <td>Radio de dos vías o un bus compartido entre nodos.</td>
            </tr>
            <tr>
              <td>
                <strong>Full-duplex (FDX)</strong>
              </td>
              <td>Dos, independientes</td>
              <td>
                <span className="tick">Sí</span>
              </td>
              <td>No requiere</td>
              <td>Videollamada o enlace troncal con canales por sentido.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="callout callout--info mt-12">
        <ArrowLeftRight size={15} aria-hidden />
        <div>
          <strong className="callout__title">Lectura de la comparación</strong>
          La simultaneidad de FDX no se supone: se verifica con el tiempo acumulado en el que ambos
          canales estuvieron activos durante tus pruebas. En SPX y HDX ese valor es siempre 0 ms
          porque solo existe un sentido activo a la vez.
        </div>
      </div>

      <div className="inline text-xs muted mt-12" style={{ gap: 14 }}>
        <span className="inline" style={{ gap: 5 }}>
          <Gauge size={12} aria-hidden /> Tasa nominal configurable
        </span>
        <span className="inline" style={{ gap: 5 }}>
          <Timer size={12} aria-hidden /> Tiempos teóricos, no mediciones físicas
        </span>
        <span className="inline" style={{ gap: 5 }}>
          <ArrowRight size={12} aria-hidden /> El registro conserva las pruebas de los tres modos
        </span>
      </div>
    </div>
  );
}
