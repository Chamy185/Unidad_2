import { useCallback, useState } from 'react';
import { ArrowRightLeft, Timer } from 'lucide-react';
import { LabHeader } from '../../components/labs/LabHeader';
import { Panel } from '../../components/ui/Panel';
import { Segmented } from '../../components/ui/Segmented';
import type { SegmentedOption } from '../../components/ui/Segmented';
import { AsyncExperiment } from './AsyncExperiment';
import { IsochronousExperiment } from './IsochronousExperiment';
import { SyncComparison } from './SyncComparison';
import { SyncExperiment } from './SyncExperiment';
import type { SyncMode, SyncSummary } from './types';

const MODE_OPTIONS: Array<SegmentedOption<SyncMode>> = [
  { value: 'async', label: 'Asíncrona', sub: 'inicio / parada' },
  { value: 'sync', label: 'Síncrona', sub: 'preámbulo + bloques' },
  { value: 'iso', label: 'Isócrona', sub: 'ranuras regulares' },
];

export function SyncLab() {
  const [mode, setMode] = useState<SyncMode>('async');
  const [summaries, setSummaries] = useState<Partial<Record<SyncMode, SyncSummary>>>({});

  const updateSummary = useCallback((target: SyncMode, summary: SyncSummary) => {
    setSummaries((previous) => {
      const current = previous[target];
      if (
        current &&
        current.overheadPct === summary.overheadPct &&
        current.totalBits === summary.totalBits &&
        current.timeMs === summary.timeMs &&
        current.extraBits === summary.extraBits
      ) {
        return previous;
      }
      return { ...previous, [target]: summary };
    });
  }, []);

  const onAsyncSummary = useCallback(
    (summary: SyncSummary) => updateSummary('async', summary),
    [updateSummary],
  );
  const onSyncSummary = useCallback(
    (summary: SyncSummary) => updateSummary('sync', summary),
    [updateSummary],
  );
  const onIsoSummary = useCallback(
    (summary: SyncSummary) => updateSummary('iso', summary),
    [updateSummary],
  );

  return (
    <div className="module-view">
      <LabHeader
        eyebrow="Módulo 03 · Unidad 2"
        title="Tipos de sincronización"
        lead="Compara cómo se alinean transmisor y receptor: delimitando cada carácter, recuperando el reloj al inicio del bloque o garantizando un ritmo regular de envío."
        objective={
          <>
            Construir y observar tramas <strong>asíncronas</strong>, flujos{' '}
            <strong>síncronos</strong> con preámbulo y secuencias <strong>isócronas</strong>,
            identificando en cada caso el mecanismo de sincronización, su sobrecarga y el efecto de
            la temporización.
          </>
        }
        tags={['Asíncrona', 'Síncrona', 'Isócrona', 'Tramas']}
      />

      <div className="sync-tabs">
        <Segmented
          options={MODE_OPTIONS}
          value={mode}
          onChange={setMode}
          ariaLabel="Modalidad de sincronización"
          large
        />
      </div>

      <div key={mode}>
        {mode === 'async' ? <AsyncExperiment onSummary={onAsyncSummary} /> : null}
        {mode === 'sync' ? <SyncExperiment onSummary={onSyncSummary} /> : null}
        {mode === 'iso' ? <IsochronousExperiment onSummary={onIsoSummary} /> : null}
      </div>

      <section className="lab-compare">
        <Panel
          title="Comparación de las tres modalidades"
          subtitle="Sincronización, sobrecarga y temporización"
          icon={<ArrowRightLeft size={15} aria-hidden />}
        >
          <SyncComparison summaries={summaries} />
          <div className="inline text-xs muted mt-12" style={{ gap: 10 }}>
            <Timer size={12} aria-hidden />
            Las sobrecargas y los tiempos se recalculan al cambiar los parámetros de cada
            experimento.
          </div>
        </Panel>
      </section>
    </div>
  );
}
