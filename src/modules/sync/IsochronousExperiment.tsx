import { useEffect, useMemo, useState } from 'react';
import { FileText, Gauge, SlidersHorizontal, Timer } from 'lucide-react';
import { ExecControls } from '../../components/labs/ExecControls';
import { Badge } from '../../components/ui/Badge';
import { Callout } from '../../components/ui/Callout';
import { KeyValue } from '../../components/ui/Legend';
import { Panel } from '../../components/ui/Panel';
import { Slider } from '../../components/ui/Slider';
import { Stat, StatGrid } from '../../components/ui/Stat';
import { useRafLoop } from '../../hooks/useRafLoop';
import { cx } from '../../lib/cx';
import { formatBitrate, formatMs, formatPercent } from '../../lib/format';
import { jitterSequence } from '../../lib/random';
import type { SyncSummary } from './types';

const SEED = 20261;

interface IsochronousExperimentProps {
  onSummary: (summary: SyncSummary) => void;
}

export function IsochronousExperiment({ onSummary }: IsochronousExperimentProps) {
  const [interval, setIntervalMs] = useState(500);
  const [packetCount, setPacketCount] = useState(8);
  const [payloadBytes, setPayloadBytes] = useState(4);
  const [jitterPct, setJitterPct] = useState(0);
  const [speed, setSpeed] = useState(1);

  const [clock, setClock] = useState(0);
  const [running, setRunning] = useState(false);
  const [complete, setComplete] = useState(false);

  const jitterMs = (interval * jitterPct) / 100;
  const offsets = useMemo(
    () => jitterSequence(packetCount, jitterMs, SEED),
    [packetCount, jitterMs],
  );

  const times = useMemo(() => {
    const result: number[] = [];
    let previous = 0;
    for (let index = 0; index < packetCount; index += 1) {
      let instant = index * interval + offsets[index];
      if (index > 0) {
        instant = Math.max(instant, previous + interval * 0.2);
      }
      instant = Math.max(0, instant);
      result.push(instant);
      previous = instant;
    }
    return result;
  }, [packetCount, interval, offsets]);

  const lastTime = times[times.length - 1] ?? 0;
  const totalDuration = Math.max(lastTime + interval * 0.9, interval);

  useEffect(() => {
    setClock(0);
    setRunning(false);
    setComplete(false);
  }, [interval, packetCount, payloadBytes, jitterPct]);

  useEffect(() => {
    if (running && clock >= totalDuration) {
      setRunning(false);
      setComplete(true);
    }
  }, [clock, running, totalDuration]);

  useRafLoop(running, (dt) => {
    setClock((previous) => Math.min(totalDuration, previous + dt * speed));
  });

  const intervals = times.slice(1).map((instant, index) => instant - times[index]);
  const meanInterval =
    intervals.length > 0
      ? intervals.reduce((sum, value) => sum + value, 0) / intervals.length
      : interval;
  const variance =
    intervals.length > 0
      ? intervals.reduce((sum, value) => sum + (value - meanInterval) ** 2, 0) / intervals.length
      : 0;
  const stdDeviation = Math.sqrt(variance);
  const maxDeviation = times.reduce(
    (max, instant, index) => Math.max(max, Math.abs(instant - index * interval)),
    0,
  );
  const regularity = Math.max(0, 100 - (maxDeviation / interval) * 100);

  const sentCount = times.filter((instant) => instant <= clock).length;
  const nextTime = times.find((instant) => instant > clock);
  const progress = totalDuration > 0 ? Math.min(100, (clock / totalDuration) * 100) : 0;
  const bitrate = (payloadBytes * 8) / (interval / 1000);
  const payloadBits = packetCount * payloadBytes * 8;

  const summary = useMemo<SyncSummary>(
    () => ({
      overheadPct: 0,
      totalBits: payloadBits,
      timeMs: lastTime,
      extraBits: 0,
    }),
    [payloadBits, lastTime],
  );

  useEffect(() => {
    onSummary(summary);
  }, [summary, onSummary]);

  const start = () => {
    if (complete) {
      setClock(0);
      setComplete(false);
    }
    setRunning(true);
  };

  const reset = () => {
    setRunning(false);
    setClock(0);
    setComplete(false);
  };

  return (
    <div className="lab-grid">
      <aside className="lab-side">
        <Panel
          title="Ritmo de envío"
          subtitle="Intervalo, carga útil y perturbación"
          icon={<SlidersHorizontal size={15} aria-hidden />}
        >
          <Slider
            label="Intervalo entre paquetes"
            value={interval}
            min={200}
            max={2000}
            step={100}
            onChange={setIntervalMs}
            format={(value) => `${value} ms`}
            minLabel="200 ms"
            maxLabel="2 s"
            hint="Cada paquete ocupa su ranura temporal. El intervalo define la cadencia."
          />

          <Slider
            label="Número de paquetes"
            value={packetCount}
            min={4}
            max={16}
            step={1}
            onChange={setPacketCount}
            format={(value) => `${value}`}
            minLabel="4"
            maxLabel="16"
          />

          <Slider
            label="Carga útil por paquete"
            value={payloadBytes}
            min={1}
            max={8}
            step={1}
            onChange={setPayloadBytes}
            format={(value) => `${value} B`}
            minLabel="1 byte"
            maxLabel="8 bytes"
            hint={`Cada paquete transporta ${payloadBytes * 8} bits de información.`}
          />

          <Slider
            label="Perturbación de temporización"
            value={jitterPct}
            min={0}
            max={40}
            step={5}
            onChange={setJitterPct}
            format={(value) => (value === 0 ? '0 %' : `±${Math.round(jitterMs)} ms`)}
            minLabel="ideal"
            maxLabel="±40 %"
            hint="Variación inyectada de forma determinista para estudiar la regularidad. No es una medición de red."
          />

          <Slider
            label="Velocidad de animación"
            value={speed}
            min={1}
            max={3}
            step={0.5}
            onChange={setSpeed}
            format={(value) => `${value.toFixed(1)}×`}
            minLabel="1×"
            maxLabel="3×"
          />

          <Callout tone="info">
            La isócrona garantiza <strong>cuándo</strong> llega cada paquete, no una estructura de
            trama concreta. Es habitual en audio y video en tiempo real, donde la regularidad importa
            más que la sobrecarga.
          </Callout>
        </Panel>
      </aside>

      <div className="lab-col">
        <div className="stage">
          <div className="stage__head">
            <span className="stage__title">
              <Timer size={13} aria-hidden /> Flujo isócrono
            </span>
            <div className="stage__meta">
              <Badge tone="violet">ISÓCRONA</Badge>
              <span>t = {formatMs(clock)}</span>
            </div>
          </div>

          <div className="stage__body">
            <div className="iso">
              <div className="iso__head">
                <span>Línea de tiempo · ranuras regulares</span>
                <span>
                  {formatMs(clock)} / {formatMs(totalDuration)}
                </span>
              </div>
              <div className="iso__track">
                <div className="iso__inner">
                  {Array.from({ length: packetCount }, (_, index) => {
                    const ideal = index * interval;
                    const showLabel = packetCount <= 8 || index % 2 === 0;
                    return (
                      <span
                        className={cx('iso__slot', index % 4 === 0 && 'iso__slot--major')}
                        style={{ left: `${(ideal / totalDuration) * 100}%` }}
                        key={index}
                      >
                        {showLabel ? (
                          <span
                            className="iso__slot-label"
                            style={{ left: 0, transform: index === 0 ? 'none' : 'translateX(-50%)' }}
                          >
                            {formatMs(ideal)}
                          </span>
                        ) : null}
                      </span>
                    );
                  })}

                  {times.map((instant, index) => {
                    const sent = instant <= clock;
                    const jittered = Math.abs(instant - index * interval) > 0.5;
                    return (
                      <span key={index}>
                        <span
                          className={cx(
                            'iso__beat',
                            sent && 'iso__beat--done',
                            jittered && 'iso__beat--jitter',
                          )}
                          style={{ left: `${(instant / totalDuration) * 100}%` }}
                        />
                        {sent ? (
                          <span
                            className={cx('iso__packet', jittered && 'iso__packet--jitter')}
                            style={{ left: `${(instant / totalDuration) * 100}%` }}
                            title={`Paquete ${index + 1} · ${formatMs(instant)}`}
                          >
                            P{index + 1}
                          </span>
                        ) : null}
                      </span>
                    );
                  })}

                  <span className="iso__playhead" style={{ left: `${progress}%` }} />
                </div>
              </div>
              <div className="iso__axis" />
            </div>

            <div className="inline text-xs muted mt-12" style={{ gap: 14, flexWrap: 'wrap' }}>
              <span>
                Enviados: <strong>{sentCount}</strong> / {packetCount}
              </span>
              <span>
                Siguiente: <strong>{nextTime !== undefined ? formatMs(nextTime - clock) : '—'}</strong>
              </span>
              <span>
                Intervalo medio: <strong>{formatMs(meanInterval)}</strong>
              </span>
              <span>
                Desviación máx.: <strong>{formatMs(maxDeviation)}</strong>
              </span>
            </div>

            <ExecControls
              progress={progress}
              running={running}
              complete={complete}
              started={clock > 0}
              onStart={start}
              onPause={() => setRunning(false)}
              onReset={reset}
              progressLabel="Avance de la secuencia"
            />
          </div>

          <div className="stage__foot">
            <span>
              T = {formatMs(interval)} · {packetCount} paquetes · {payloadBytes} B cada uno
            </span>
            <span>
              Ventana de {formatMs(totalDuration)} · tasa media {formatBitrate(bitrate)}
            </span>
          </div>
        </div>

        <div className="lab-results">
          <Panel
            title="Resultados del experimento"
            subtitle="Regularidad temporal y carga útil"
            icon={<Gauge size={15} aria-hidden />}
          >
            <StatGrid>
              <Stat label="Intervalo" value={formatMs(interval)} hint="ranura configurada" />
              <Stat label="Paquetes" value={packetCount} hint={`${payloadBytes} B cada uno`} />
              <Stat
                label="Carga útil"
                value={payloadBits}
                unit="bits"
                hint={`${payloadBytes * 8} bits por paquete`}
              />
              <Stat
                label="Tasa media"
                value={formatBitrate(bitrate)}
                tone="violet"
                hint="carga útil / intervalo"
              />
              <Stat
                label="Intervalo medio"
                value={formatMs(meanInterval)}
                tone="accent"
                hint={`σ = ${formatMs(stdDeviation)}`}
              />
              <Stat
                label="Desviación máxima"
                value={formatMs(maxDeviation)}
                tone="amber"
                hint={`jitter ±${Math.round(jitterMs)} ms`}
              />
              <Stat
                label="Regularidad"
                value={formatPercent(regularity, 0)}
                tone="blue"
                hint="respecto de la rejilla ideal"
              />
              <Stat
                label="Duración"
                value={formatMs(lastTime)}
                hint="del primer al último paquete"
              />
            </StatGrid>

            <div className="mt-12">
              <KeyValue k="Perturbación configurada" v={`±${Math.round(jitterMs)} ms (${jitterPct} %)`} />
              <KeyValue k="Semilla de la secuencia" v={String(SEED)} />
              <KeyValue k="Intervalo mínimo" v={formatMs(intervals.length ? Math.min(...intervals) : interval)} />
              <KeyValue k="Intervalo máximo" v={formatMs(intervals.length ? Math.max(...intervals) : interval)} />
              <KeyValue
                k="Estado"
                v={running ? 'enviando' : complete ? 'secuencia completada' : clock > 0 ? 'en pausa' : 'listo'}
              />
            </div>
          </Panel>

          <Panel
            title="Interpretación técnica"
            subtitle="Qué garantiza la isocronía"
            icon={<FileText size={15} aria-hidden />}
          >
            <div className="stack">
              <p className="text-sm dim">
                Con un intervalo de <strong>{formatMs(interval)}</strong> se envían{' '}
                <strong>{(1000 / interval).toFixed(2)} paquetes por segundo</strong>. Si cada uno
                transporta {payloadBytes} bytes, la tasa media requerida es{' '}
                <strong>{formatBitrate(bitrate)}</strong>. La secuencia completa dura{' '}
                {formatMs(lastTime)}.
              </p>

              <p className="text-sm dim">
                {jitterPct === 0
                  ? 'Sin perturbación, los instantes de envío coinciden exactamente con la rejilla: la desviación es 0 ms y la regularidad es del 100 %.'
                  : `Con una perturbación de ±${Math.round(jitterMs)} ms, los intervalos medidos varían entre ${formatMs(Math.min(...intervals))} y ${formatMs(Math.max(...intervals))}. La desviación máxima respecto de la rejilla es ${formatMs(maxDeviation)} y la regularidad cae a ${formatPercent(regularity, 0)}.`}{' '}
                El receptor necesita un buffer que absorba esa variación para reproducir el flujo
                sin cortes.
              </p>

              <p className="text-sm dim">
                A diferencia de la asíncrona y la síncrona, aquí no se añaden bits de inicio,
                parada ni preámbulo: la garantía es temporal. Por eso la sobrecarga de trama
                calculada es 0 %, aunque el medio debe reservar capacidad para sostener el ritmo.
              </p>

              <Callout tone="warn">
                La perturbación se inyecta con una semilla fija para que el experimento sea
                reproducible. No representa una medición de jitter de una red real.
              </Callout>

              <div className="inline text-xs muted" style={{ gap: 10 }}>
                <Timer size={12} aria-hidden />
                Ajusta el intervalo y repite: la tasa media cambia en proporción inversa.
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
