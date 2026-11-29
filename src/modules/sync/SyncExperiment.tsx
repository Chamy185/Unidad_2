import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  FileText,
  Gauge,
  Lock,
  Radio,
  RefreshCw,
  SlidersHorizontal,
  Timer,
} from 'lucide-react';
import { ExecControls } from '../../components/labs/ExecControls';
import { Badge } from '../../components/ui/Badge';
import { Callout } from '../../components/ui/Callout';
import { Field } from '../../components/ui/Field';
import { KeyValue } from '../../components/ui/Legend';
import { Panel } from '../../components/ui/Panel';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { RateSelector } from '../../components/ui/RateSelector';
import { Segmented } from '../../components/ui/Segmented';
import type { SegmentedOption } from '../../components/ui/Segmented';
import { Slider } from '../../components/ui/Slider';
import { Stat, StatGrid } from '../../components/ui/Stat';
import { useBitRunner } from '../../hooks/useBitRunner';
import { bitsToHex, chunkBits, framesToBits, padBits, preambleBits, sanitizeText, textToFrames } from '../../lib/bits';
import { cx } from '../../lib/cx';
import { formatBitrate, formatMs, formatPercent } from '../../lib/format';
import type { SyncSummary } from './types';

const MAX_CHARS = 24;

const BLOCK_OPTIONS: Array<SegmentedOption<'4' | '8' | '16'>> = [
  { value: '4', label: '4 B', sub: '32 bits' },
  { value: '8', label: '8 B', sub: '64 bits' },
  { value: '16', label: '16 B', sub: '128 bits' },
];

const PREAMBLE_OPTIONS: Array<SegmentedOption<'1' | '2'>> = [
  { value: '1', label: '1 byte', sub: '8 bits' },
  { value: '2', label: '2 bytes', sub: '16 bits' },
];

/** Onda cuadrada de reloj; `phase` en ciclos (0.5 = medio periodo de desfase). */
function squareWave(phase: number, width = 140, period = 20, high = 3, low = 13): string {
  const isHigh = (x: number) => Math.floor(x / period + phase) % 2 === 0;
  let previous = isHigh(0);
  let path = `M 0 ${previous ? high : low}`;
  for (let x = 1; x <= width; x += 1) {
    const current = isHigh(x);
    if (current !== previous) {
      path += ` H ${x} V ${current ? high : low}`;
      previous = current;
    }
  }
  return `${path} H ${width}`;
}

interface SyncExperimentProps {
  onSummary: (summary: SyncSummary) => void;
}

export function SyncExperiment({ onSummary }: SyncExperimentProps) {
  const [text, setText] = useState('NetLab sync');
  const [blockSize, setBlockSize] = useState<4 | 8 | 16>(4);
  const [preambleBytes, setPreambleBytes] = useState<1 | 2>(1);
  const [rate, setRate] = useState(2400);
  const [speed, setSpeed] = useState(2);

  const frames = useMemo(() => textToFrames(text), [text]);
  const dataBits = useMemo(() => framesToBits(frames), [frames]);
  const blockBits = blockSize * 8;
  const padded = useMemo(() => padBits(dataBits, blockBits), [dataBits, blockBits]);
  const padding = padded.length - dataBits.length;
  const blocks = useMemo(() => chunkBits(padded, blockBits), [padded, blockBits]);
  const preamble = useMemo(() => preambleBits(preambleBytes), [preambleBytes]);
  const totalBits = preamble.length + padded.length;

  const runner = useBitRunner(totalBits, 40 / speed, `${text}|${blockSize}|${preambleBytes}`);
  const units = runner.units;

  const preambleSent = Math.min(Math.floor(units), preamble.length);
  const locked = units >= preamble.length;
  const dataUnits = Math.max(0, units - preamble.length);
  const completedBlocks = Math.min(Math.floor(dataUnits / blockBits), blocks.length);
  const currentBlock = Math.min(
    Math.floor(dataUnits / blockBits),
    Math.max(blocks.length - 1, 0),
  );
  const progress = totalBits > 0 ? Math.min(100, (units / totalBits) * 100) : 0;

  const syncMs = (preamble.length / rate) * 1000;
  const streamMs = (padded.length / rate) * 1000;
  const totalMs = (totalBits / rate) * 1000;
  const elapsedMs = (units / rate) * 1000;
  const overheadPct = totalBits > 0 ? ((preamble.length + padding) / totalBits) * 100 : 0;
  const extraBits = preamble.length + padding;
  const dataProgress = padded.length > 0 ? (dataUnits / padded.length) * 100 : 0;

  const blocksRef = useRef<HTMLDivElement>(null);
  const activeBlockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = blocksRef.current;
    const block = activeBlockRef.current;
    if (!box || !block) return;
    if (block.offsetLeft < box.scrollLeft || block.offsetLeft + block.offsetWidth > box.scrollLeft + box.clientWidth) {
      box.scrollLeft = Math.max(0, block.offsetLeft - 12);
    }
  }, [currentBlock]);

  const summary = useMemo<SyncSummary>(
    () => ({
      overheadPct,
      totalBits,
      timeMs: totalMs,
      extraBits,
    }),
    [overheadPct, totalBits, totalMs, extraBits],
  );

  useEffect(() => {
    onSummary(summary);
  }, [summary, onSummary]);

  return (
    <div className="lab-grid">
      <aside className="lab-side">
        <Panel
          title="Bloques y preámbulo"
          subtitle="Sincronización previa y flujo continuo"
          icon={<SlidersHorizontal size={15} aria-hidden />}
        >
          <Field
            label="Mensaje"
            value={`${text.length}/${MAX_CHARS}`}
            htmlFor="sync-message"
            hint="Los datos se agrupan en bloques; el último se completa con relleno."
          >
            <input
              id="sync-message"
              className="input input--mono"
              value={text}
              maxLength={MAX_CHARS}
              onChange={(event) => setText(sanitizeText(event.target.value, MAX_CHARS))}
              placeholder="Escribe un mensaje…"
            />
          </Field>

          <Field label="Tamaño de bloque">
            <Segmented
              options={BLOCK_OPTIONS}
              value={String(blockSize) as '4' | '8' | '16'}
              onChange={(value) => setBlockSize(Number(value) as 4 | 8 | 16)}
              ariaLabel="Tamaño de bloque"
            />
          </Field>

          <Field label="Preámbulo de sincronización">
            <Segmented
              options={PREAMBLE_OPTIONS}
              value={preambleBytes === 2 ? '2' : '1'}
              onChange={(value) => setPreambleBytes(value === '2' ? 2 : 1)}
              ariaLabel="Bytes de preámbulo"
            />
          </Field>

          <RateSelector value={rate} onChange={setRate} />

          <Slider
            label="Velocidad de animación"
            value={speed}
            min={1}
            max={4}
            step={0.5}
            onChange={setSpeed}
            format={(value) => `${value.toFixed(1)}×`}
            minLabel="1×"
            maxLabel="4×"
          />

          <Callout tone="info">
            El preámbulo es un patrón alternado (<span className="mono">1010…</span>) que permite al
            receptor recuperar el reloj. Después del enganche, los bloques se envían sin bits de
            inicio ni parada por carácter.
          </Callout>
        </Panel>
      </aside>

      <div className="lab-col">
        <div className="stage">
          <div className="stage__head">
            <span className="stage__title">
              <Radio size={13} aria-hidden /> Enlace síncrono
            </span>
            <div className="stage__meta">
              <Badge tone="blue">SÍNCRONA</Badge>
              <span>t = {formatMs(elapsedMs)} teórico</span>
            </div>
          </div>

          <div className="stage__body">
            {frames.length === 0 ? (
              <div className="empty">Escribe al menos un carácter para formar los bloques.</div>
            ) : (
              <>
                <div className={cx('sync-lock', locked && 'sync-lock--locked')}>
                  <div className="sync-lock__clocks">
                    <div className="clock-row">
                      <span className="clock-row__label">TX</span>
                      <svg className="clock-wave" viewBox="0 0 140 16" preserveAspectRatio="none" aria-hidden>
                        <path d={squareWave(0)} fill="none" stroke="var(--text-mute)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
                      </svg>
                    </div>
                    <div className="clock-row">
                      <span className="clock-row__label">RX</span>
                      <svg className="clock-wave" viewBox="0 0 140 16" preserveAspectRatio="none" aria-hidden>
                        <path
                          d={squareWave(locked ? 0 : 0.5)}
                          fill="none"
                          stroke={locked ? 'var(--green)' : 'var(--amber)'}
                          strokeWidth={1.4}
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                    </div>
                  </div>
                  <div className="sync-lock__body">
                    <div className="sync-lock__title">
                      {locked ? (
                        <>
                          <Lock size={12} aria-hidden /> Enlace sincronizado
                        </>
                      ) : (
                        <>
                          <RefreshCw size={12} aria-hidden /> Recuperando reloj…
                        </>
                      )}
                    </div>
                    <p className="sync-lock__desc">
                      {locked
                        ? `Fase alineada tras ${preamble.length} bits de preámbulo. El receptor puede muestrear los bloques sin delimitadores por carácter.`
                        : `El receptor ajusta su reloj con el patrón del preámbulo (${preambleSent}/${preamble.length} bits).`}
                    </p>
                    <div className="preamble" title="Patrón de preámbulo 0xAA">
                      {preamble.map((bit, index) => (
                        <span className={index < preambleSent ? 'sent' : undefined} key={index}>
                          {bit}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-16">
                  <ProgressBar
                    value={dataProgress}
                    label="Flujo de bloques"
                    valueLabel={`${completedBlocks}/${blocks.length} recibidos`}
                    tone="blue"
                  />
                </div>

                <div className="mt-12">
                  <div className="spread mb-12">
                    <span className="field__label">Bloques de datos</span>
                    <span className="text-xs muted mono">
                      {blockSize} B por bloque · {bitsToHex(padded.slice(0, 8))}…
                    </span>
                  </div>
                  <div className="blocks" ref={blocksRef}>
                    {blocks.map((block, index) => {
                      const isDone = index < completedBlocks || runner.complete;
                      const isActive = locked && !runner.complete && index === currentBlock;
                      return (
                        <div
                          className={cx(
                            'block',
                            isDone && 'block--done',
                            isActive && 'block--active',
                            !isDone && !isActive && 'block--pending',
                          )}
                          key={index}
                          ref={isActive ? activeBlockRef : undefined}
                        >
                          <div className="block__head">
                            <span>BLOQUE {index + 1}</span>
                            <span>{block.length} b</span>
                          </div>
                          <div className="block__bytes">{bitsToHex(block)}</div>
                          <div className="block__status">
                            {isDone ? (
                              <>
                                <Check size={9} aria-hidden /> recibido
                              </>
                            ) : isActive ? (
                              <>
                                <RefreshCw size={9} aria-hidden /> recibiendo
                              </>
                            ) : (
                              <>
                                <Clock size={9} aria-hidden /> en espera
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <ExecControls
                  progress={progress}
                  running={runner.running}
                  complete={runner.complete}
                  started={units > 0}
                  disabled={totalBits === 0}
                  onStart={runner.start}
                  onPause={runner.pause}
                  onReset={runner.reset}
                  progressLabel="Avance del enlace"
                />
              </>
            )}
          </div>

          <div className="stage__foot">
            <span>
              Preámbulo {preamble.length} bits · bloque {blockSize} bytes · {blocks.length} bloque
              {blocks.length === 1 ? '' : 's'}
            </span>
            <span>
              Sincronización {formatMs(syncMs)} + datos {formatMs(streamMs)} = {formatMs(totalMs)}
            </span>
          </div>
        </div>

        <div className="lab-results">
          <Panel
            title="Resultados del experimento"
            subtitle="Eficiencia del flujo continuo"
            icon={<Gauge size={15} aria-hidden />}
          >
            <StatGrid>
              <Stat label="Caracteres" value={frames.length} hint="datos útiles" />
              <Stat
                label="Bloques"
                value={blocks.length}
                hint={`${blockSize} bytes por bloque`}
              />
              <Stat
                label="Preámbulo"
                value={preamble.length}
                unit="bits"
                hint={`${preambleBytes} byte${preambleBytes === 1 ? '' : 's'} 0xAA`}
              />
              <Stat label="Relleno" value={padding} unit="bits" hint="cierre del último bloque" />
              <Stat
                label="Sobrecarga"
                value={formatPercent(overheadPct, 1)}
                tone="blue"
                hint="preámbulo + relleno"
              />
              <Stat
                label="Tiempo total"
                value={formatMs(totalMs)}
                tone="accent"
                hint={`a ${formatBitrate(rate)}`}
              />
            </StatGrid>

            <div className="mt-12">
              <KeyValue k="Bits de datos" v={`${dataBits.length} bits`} />
              <KeyValue k="Bits en línea" v={`${totalBits} bits`} />
              <KeyValue k="Bits de control" v={`${extraBits} bits`} />
              <KeyValue k="Tiempo de sincronización" v={formatMs(syncMs)} />
              <KeyValue
                k="Bloques recibidos"
                v={`${completedBlocks}/${blocks.length}`}
                accent={completedBlocks === blocks.length}
              />
            </div>
          </Panel>

          <Panel
            title="Interpretación técnica"
            subtitle="Sincronización previa y transmisión por bloques"
            icon={<FileText size={15} aria-hidden />}
          >
            <div className="stack">
              <p className="text-sm dim">
                Antes de enviar datos, el enlace transmite un preámbulo de{' '}
                <strong>{preamble.length} bits</strong> con un patrón alternado. El receptor usa esos
                flancos para recuperar el reloj y alinear su fase; cuando lo logra, los{' '}
                <strong>{blocks.length} bloques</strong> de {blockSize} bytes fluyen de forma
                continua, sin un inicio y una parada por carácter.
              </p>

              <p className="text-sm dim">
                La sobrecarga total es <strong>{formatPercent(overheadPct, 1)}</strong>: el
                preámbulo aporta {preamble.length} bits y el relleno del último bloque añade{' '}
                {padding}. El tiempo total es{' '}
                <span className="mono">
                  ({preamble.length} + {padded.length}) / {rate} = {formatMs(totalMs)}
                </span>
                .
              </p>

              <p className="text-sm dim">
                Frente a la asíncrona, la síncrona amortiza el costo de sincronización entre todos
                los caracteres: cuantos más datos, menor es la sobrecarga relativa. El precio es
                necesitar un reloj estable y un receptor que mantenga el enganche durante todo el
                bloque.
              </p>

              <Callout tone="warn">
                El relleno se descarta en el receptor. Los tiempos son cálculos teóricos con tasa
                constante y no incluyen latencia de propagación ni errores de transmisión.
              </Callout>

              <div className="inline text-xs muted" style={{ gap: 10 }}>
                <Timer size={12} aria-hidden />
                Prueba con bloques de 4, 8 y 16 bytes: la sobrecarga del preámbulo se reparte entre
                más datos.
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
