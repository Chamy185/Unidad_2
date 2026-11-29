import { useEffect, useMemo, useState } from 'react';
import { ArrowRightLeft, FileText, Gauge, SlidersHorizontal, Timer, Waves } from 'lucide-react';
import { ExecControls } from '../../components/labs/ExecControls';
import { LabHeader } from '../../components/labs/LabHeader';
import { Receiver } from '../../components/labs/Receiver';
import { Badge } from '../../components/ui/Badge';
import { Callout } from '../../components/ui/Callout';
import { Field } from '../../components/ui/Field';
import { KeyValue, Legend } from '../../components/ui/Legend';
import { Panel } from '../../components/ui/Panel';
import { RateSelector } from '../../components/ui/RateSelector';
import { Segmented } from '../../components/ui/Segmented';
import type { SegmentedOption } from '../../components/ui/Segmented';
import { Slider } from '../../components/ui/Slider';
import { Stat, StatGrid } from '../../components/ui/Stat';
import { BitMatrix } from '../../components/viz/BitMatrix';
import { BitWaveform } from '../../components/viz/BitWaveform';
import { useRafLoop } from '../../hooks/useRafLoop';
import { framesToBits, sanitizeText, textToFrames } from '../../lib/bits';
import { formatBitrate, formatMs } from '../../lib/format';
import { ModesComparison } from './ModesComparison';
import { ParallelChannel } from './ParallelChannel';
import { SerialChannel } from './SerialChannel';

type TxMode = 'serial' | 'parallel';

const MAX_CHARS = 24;

const MODE_OPTIONS: Array<SegmentedOption<TxMode>> = [
  { value: 'serial', label: 'Serie', sub: '1 línea' },
  { value: 'parallel', label: 'Paralelo', sub: '8 líneas' },
];

export function ModesLab() {
  const [text, setText] = useState('NetLab');
  const [mode, setMode] = useState<TxMode>('serial');
  const [rate, setRate] = useState(2400);
  const [speed, setSpeed] = useState(2);

  const [units, setUnits] = useState(0);
  const [running, setRunning] = useState(false);
  const [complete, setComplete] = useState(false);

  const frames = useMemo(() => textToFrames(text), [text]);
  const flatBits = useMemo(() => framesToBits(frames), [frames]);
  const totalChars = frames.length;
  const totalBits = flatBits.length;
  const totalUnits = mode === 'serial' ? totalBits : totalChars;

  const bitDurationMs = 110 / speed;

  useEffect(() => {
    setRunning(false);
    setUnits(0);
    setComplete(false);
  }, [text, mode]);

  useEffect(() => {
    if (running && totalUnits > 0 && units >= totalUnits) {
      setRunning(false);
      setComplete(true);
    }
  }, [units, running, totalUnits]);

  useRafLoop(running, (dt) => {
    setUnits((previous) => Math.min(totalUnits, previous + dt / bitDurationMs));
  });

  const start = () => {
    if (totalUnits === 0) return;
    if (complete) {
      setUnits(0);
      setComplete(false);
    }
    setRunning(true);
  };

  const reset = () => {
    setRunning(false);
    setUnits(0);
    setComplete(false);
  };

  const serialMs = totalBits > 0 ? (totalBits / rate) * 1000 : 0;
  const parallelMs = totalChars > 0 ? (totalChars / rate) * 1000 : 0;
  const improvement = parallelMs > 0 ? serialMs / parallelMs : 0;

  const progress = totalUnits > 0 ? Math.min(100, (units / totalUnits) * 100) : 0;
  const simulatedMs = ((mode === 'serial' ? units : units * 8) / rate) * 1000;

  const charIndex = mode === 'serial' ? Math.floor(units / 8) : Math.floor(units);
  const safeCharIndex = Math.min(charIndex, Math.max(totalChars - 1, 0));
  const currentFrame = frames[safeCharIndex] ?? null;
  const bitIndex = Math.min(Math.floor(units), Math.max(totalBits - 1, 0));
  const currentBit = flatBits[bitIndex] ?? 0;
  const frac = complete ? 1 : units - Math.floor(units);

  const receivedChars = Math.min(
    mode === 'serial' ? Math.floor(units / 8) : Math.floor(units),
    totalChars,
  );
  const receivedText = frames
    .slice(0, receivedChars)
    .map((frame) => frame.char)
    .join('');

  return (
    <div className="module-view">
      <LabHeader
        eyebrow="Módulo 02 · Unidad 2"
        title="Modos de transmisión"
        lead="Compara el envío secuencial de bits por una sola línea con el envío simultáneo de los ocho bits de cada carácter por líneas separadas."
        objective={
          <>
            Medir y comparar el <strong>tiempo de transmisión</strong> de un mensaje en modo serie y
            paralelo, observando el orden en que viajan los bits y el instante en que el receptor
            puede decodificar cada carácter.
          </>
        }
        tags={['Serie', 'Paralelo', '8 bits', 'Tiempo teórico']}
      />

      <div className="lab-grid">
        <aside className="lab-side">
          <Panel
            title="Parámetros del experimento"
            subtitle="Mensaje, modo de envío y tasa nominal"
            icon={<SlidersHorizontal size={15} aria-hidden />}
          >
            <Field
              label="Mensaje a transmitir"
              value={`${text.length}/${MAX_CHARS}`}
              htmlFor="modes-message"
              hint="Codificación de 8 bits por carácter (ISO-8859-1). Los caracteres fuera de ese repertorio se sustituyen por «?»."
            >
              <input
                id="modes-message"
                className="input input--mono"
                value={text}
                maxLength={MAX_CHARS}
                placeholder="Escribe un mensaje…"
                onChange={(event) => setText(sanitizeText(event.target.value, MAX_CHARS))}
              />
            </Field>

            <Field label="Modo de transmisión">
              <Segmented
                options={MODE_OPTIONS}
                value={mode}
                onChange={setMode}
                ariaLabel="Modo de transmisión"
                large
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
              hint="Acelera la animación sin alterar el tiempo teórico ni la proporción entre ambos modos."
            />

            <Callout tone="info">
              Los bits se transmiten de <strong>D0 (LSB)</strong> a <strong>D7 (MSB)</strong>. En
              paralelo, los ocho bits del mismo carácter comparten el mismo instante de envío.
            </Callout>
          </Panel>
        </aside>

        <div className="lab-col">
          <div className="stage">
            <div className="stage__head">
              <span className="stage__title">
                <Waves size={13} aria-hidden /> Canal de transmisión
              </span>
              <div className="stage__meta">
                <Badge tone={mode === 'serial' ? 'blue' : 'accent'}>
                  {mode === 'serial' ? 'Serie' : 'Paralelo'}
                </Badge>
                <span>t = {formatMs(simulatedMs)} teórico</span>
              </div>
            </div>

            <div className="stage__body">
              {totalChars === 0 ? (
                <div className="empty">Escribe al menos un carácter para iniciar el experimento.</div>
              ) : mode === 'serial' ? (
                <SerialChannel
                  bit={currentBit}
                  index={bitIndex}
                  total={totalBits}
                  frac={frac}
                />
              ) : (
                <ParallelChannel
                  frame={currentFrame}
                  frac={frac}
                  charIndex={safeCharIndex}
                  totalChars={totalChars}
                />
              )}

              <div className="mt-16">
                <div className="spread mb-12">
                  <span className="field__label">Tramas del mensaje · 8 bits por carácter</span>
                  <span className="text-xs muted mono">D0 = LSB · primero</span>
                </div>
                <BitMatrix
                  frames={frames}
                  mode={mode}
                  bitsSent={units}
                  charsSent={units}
                />
                <div className="mt-12">
                  <Legend
                    items={[
                      { label: 'Completado', swatch: 'accent' },
                      { label: 'En la línea', swatch: 'blue' },
                      { label: 'Pendiente', swatch: 'idle' },
                    ]}
                  />
                </div>
              </div>

              {mode === 'serial' && totalBits > 0 ? (
                <div className="mt-16">
                  <div className="spread mb-12">
                    <span className="field__label">Señal en la línea única</span>
                    <span className="text-xs muted mono">nivel de línea 0 / 1</span>
                  </div>
                  <BitWaveform bits={flatBits} cursor={Math.min(units, totalBits)} />
                </div>
              ) : null}

              <div className="mt-16">
                <Receiver
                  text={receivedText}
                  receivedChars={receivedChars}
                  totalChars={totalChars}
                  running={running}
                  complete={complete}
                />
              </div>

              <ExecControls
                progress={progress}
                running={running}
                complete={complete}
                started={units > 0}
                disabled={totalUnits === 0}
                onStart={start}
                onPause={() => setRunning(false)}
                onReset={reset}
                progressLabel="Avance del mensaje"
              />
            </div>

            <div className="stage__foot">
              <span>
                Tasa nominal {formatBitrate(rate)} · 1 bit = {formatMs(1000 / rate)}
              </span>
              <span>
                Animación {speed.toFixed(1)}× · proporción serie:paralelo = 8:1
              </span>
            </div>
          </div>

          <div className="lab-results">
            <Panel
              title="Resultados del experimento"
              subtitle="Cálculos a partir del mensaje y la tasa nominal"
              icon={<Gauge size={15} aria-hidden />}
            >
              <StatGrid>
                <Stat
                  label="Caracteres"
                  value={totalChars}
                  hint="ISO-8859-1, 8 bits"
                />
                <Stat label="Bits totales" value={totalBits} unit="bits" hint="8 por carácter" />
                <Stat
                  label="Tiempo serie"
                  value={formatMs(serialMs)}
                  tone="blue"
                  hint={`${totalBits} bits ÷ ${formatBitrate(rate)}`}
                />
                <Stat
                  label="Tiempo paralelo"
                  value={formatMs(parallelMs)}
                  tone="accent"
                  hint={`${totalChars} caracteres ÷ ${formatBitrate(rate)}`}
                />
                <Stat
                  label="Mejora teórica"
                  value={improvement > 0 ? `${improvement.toFixed(0)}×` : '—'}
                  tone="violet"
                  hint="ocho bits por unidad de tiempo"
                />
                <Stat
                  label="Tiempo transcurrido"
                  value={formatMs(simulatedMs)}
                  hint="según el avance actual"
                />
              </StatGrid>

              <div className="mt-12">
                <KeyValue k="Modo activo" v={mode === 'serial' ? 'Serie' : 'Paralelo'} />
                <KeyValue k="Bits enviados" v={`${Math.min(Math.floor(units * (mode === 'serial' ? 1 : 8)), totalBits)} / ${totalBits}`} />
                <KeyValue
                  k="Caracteres decodificados"
                  v={`${receivedChars} / ${totalChars}`}
                  accent={receivedChars === totalChars && totalChars > 0}
                />
                <KeyValue k="Estado" v={running ? 'transmitiendo' : complete ? 'completado' : units > 0 ? 'en pausa' : 'listo'} />
              </div>
            </Panel>

            <Panel
              title="Interpretación técnica"
              subtitle="Qué significa el resultado observado"
              icon={<FileText size={15} aria-hidden />}
            >
              <div className="stack">
                {mode === 'serial' ? (
                  <p className="text-sm dim">
                    La línea única transporta un bit por unidad de tiempo. Para {totalBits} bits a{' '}
                    <strong>{formatBitrate(rate)}</strong>, el tiempo es{' '}
                    <span className="mono">
                      t = {totalBits} / {rate} = {formatMs(serialMs)}
                    </span>
                    . El receptor debe acumular ocho bits consecutivos para reconstruir cada
                    carácter, por eso el texto aparece letra a letra.
                  </p>
                ) : (
                  <p className="text-sm dim">
                    Los ocho bits de cada carácter se colocan al mismo tiempo en las líneas
                    D0…D7. Con un carácter por unidad de tiempo, {totalChars} caracteres requieren{' '}
                    <span className="mono">
                      t = {totalChars} / {rate} = {formatMs(parallelMs)}
                    </span>
                    . El receptor recibe el carácter completo en un solo paso.
                  </p>
                )}

                <p className="text-sm dim">
                  La mejora teórica es de <strong>{improvement > 0 ? improvement.toFixed(0) : '—'}×</strong>{' '}
                  porque se transfieren ocho bits por unidad de tiempo en lugar de uno. El precio es
                  el cableado: ocho conductores en vez de uno, y la posibilidad de que las líneas
                  lleguen con desfase (skew) en distancias largas.
                </p>

                <p className="text-sm dim">
                  El tiempo transcurrido se calcula con los bits realmente enviados y la tasa
                  nominal. Cambia al modo paralelo y repite el experimento con el mismo mensaje para
                  comparar ambos resultados.
                </p>

                <Callout tone="warn">
                  Los tiempos son estimaciones conceptuales con tasa constante. No incluyen bits de
                  control, sobrecarga de protocolo ni desfase entre líneas, y no constituyen
                  mediciones físicas del enlace.
                </Callout>

                <div className="inline text-xs muted" style={{ gap: 10 }}>
                  <Timer size={12} aria-hidden />
                  La velocidad de animación solo cambia la duración visual.
                </div>
              </div>
            </Panel>
          </div>
        </div>
      </div>

      <section className="lab-compare">
        <Panel
          title="Comparación serie vs. paralelo"
          subtitle="Diferencia estructural y tiempo teórico del mensaje actual"
          icon={<ArrowRightLeft size={15} aria-hidden />}
        >
          <ModesComparison serialMs={serialMs} parallelMs={parallelMs} chars={totalChars} />
        </Panel>
      </section>
    </div>
  );
}
