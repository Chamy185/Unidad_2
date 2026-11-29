import { Callout } from '../../components/ui/Callout';
import { formatMs, formatPercent } from '../../lib/format';
import { SYNC_META } from './types';
import type { SyncMode, SyncSummary } from './types';

const MODES: SyncMode[] = ['async', 'sync', 'iso'];

interface SyncComparisonProps {
  summaries: Partial<Record<SyncMode, SyncSummary>>;
}

export function SyncComparison({ summaries }: SyncComparisonProps) {
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="sync-summary">
        {MODES.map((mode) => {
          const meta = SYNC_META[mode];
          const summary = summaries[mode];
          return (
            <div className="sync-summary__item" key={mode}>
              <div className="sync-summary__label">
                <span className={`badge ${mode === 'async' ? 'badge--amber' : mode === 'sync' ? 'badge--blue' : 'badge--violet'}`}>
                  {meta.short}
                </span>
              </div>
              <div className="sync-summary__value">
                {summary ? formatPercent(summary.overheadPct, 1) : '—'}
              </div>
              <div className="sync-summary__hint">
                Sobrecarga calculada ·{' '}
                {summary ? formatMs(summary.timeMs) : 'abre el experimento para calcularla'}
              </div>
              <p className="dir-card__desc">{meta.tagline}</p>
            </div>
          );
        })}
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Modalidad</th>
              <th>Mecanismo de sincronización</th>
              <th>Unidad transmitida</th>
              <th>Sobrecarga</th>
              <th>Tiempo de la configuración</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>Asíncrona</strong>
              </td>
              <td>Bit de inicio y bits de parada por cada carácter.</td>
              <td>Carácter</td>
              <td className="table__mono">
                {summaries.async ? formatPercent(summaries.async.overheadPct, 1) : '—'}
              </td>
              <td className="table__mono">
                {summaries.async ? formatMs(summaries.async.timeMs) : '—'}
              </td>
            </tr>
            <tr>
              <td>
                <strong>Síncrona</strong>
              </td>
              <td>Preámbulo de recuperación de reloj y bloques continuos.</td>
              <td>Bloque</td>
              <td className="table__mono">
                {summaries.sync ? formatPercent(summaries.sync.overheadPct, 1) : '—'}
              </td>
              <td className="table__mono">
                {summaries.sync ? formatMs(summaries.sync.timeMs) : '—'}
              </td>
            </tr>
            <tr>
              <td>
                <strong>Isócrona</strong>
              </td>
              <td>Ranuras temporales separadas por un intervalo fijo.</td>
              <td>Paquete</td>
              <td className="table__mono">0.0 %</td>
              <td className="table__mono">
                {summaries.iso ? formatMs(summaries.iso.timeMs) : '—'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout tone="info">
        <strong className="callout__title">Cómo leer la comparación</strong>
        La sobrecarga sí es comparable entre configuraciones: mide los bits añadidos para
        sincronizar frente al total transmitido. Los tiempos corresponden a la configuración de cada
        experimento, no a un mismo mensaje. En la isócrona, el tiempo mostrado es la duración de la
        secuencia de paquetes, no el de una trama con delimitadores.
      </Callout>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Necesidad</th>
              <th>Asíncrona</th>
              <th>Síncrona</th>
              <th>Isócrona</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>Reloj compartido</strong>
              </td>
              <td>No: se rearma en cada inicio.</td>
              <td>Sí: se recupera con el preámbulo.</td>
              <td>Sí: la cadencia debe sostenerse.</td>
            </tr>
            <tr>
              <td>
                <strong>Delimitadores por carácter</strong>
              </td>
              <td>Sí: inicio y parada.</td>
              <td>No: bloques continuos.</td>
              <td>No: la ranura temporal delimita el paquete.</td>
            </tr>
            <tr>
              <td>
                <strong>Tolerancia a la variación temporal</strong>
              </td>
              <td>Alta: cada carácter se resincroniza.</td>
              <td>Media: el enganche debe mantenerse.</td>
              <td>Baja: exige un buffer de recepción.</td>
            </tr>
            <tr>
              <td>
                <strong>Uso típico</strong>
              </td>
              <td>Teclados, terminales y enlaces de baja velocidad.</td>
              <td>Transferencia de bloques y enlaces de datos.</td>
              <td>Audio y video en tiempo real.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
