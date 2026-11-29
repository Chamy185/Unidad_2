import { useEffect, useMemo, useState } from 'react';
import { FileText, Gauge, SlidersHorizontal, Timer, Waves } from 'lucide-react';
import { ExecControls } from '../../components/labs/ExecControls';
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
import { BitWaveform } from '../../components/viz/BitWaveform';
import { useBitRunner } from '../../hooks/useBitRunner';
import { sanitizeText } from '../../lib/bits';
import { formatBitrate, formatMs, formatPercent } from '../../lib/format';
import { buildAsyncFraming } from './asyncFraming';
import { AsyncFrameStrip } from './AsyncFrameStrip';
import type { SyncSummary } from './types';

const MAX_CHARS = 12;

const STOP_OPTIONS: Array<SegmentedOption<'1' | '2'>> = [
  { value: '1', label: '1 bit', sub: 'parada' },
  { value: '2', label: '2 bits', sub: 'parada' },
];

interface AsyncExperimentProps {
  onSummary: (summary: SyncSummary) => void;
}

export function AsyncExperiment({ onSummary }: AsyncExperimentProps) {
  const [text, setText] = useState('Hola');
  const [stopBits, setStopBits] = useState<1 | 2>(1);
  const [gapBits, setGapBits] = useState(1);
  const [rate, setRate] = useState(1200);
  const [speed, setSpeed] = useState(2);

  const framing = useMemo(
    () => buildAsyncFraming(text, stopBits, gapBits),
    [text, stopBits, gapBits],
  );
  const totalBits = framing.totalBits;
  const runner = useBitRunner(totalBits, 230 / speed, `${text}|${stopBits}|${gapBits}`);

  const units = runner.units;
  const cursor = Math.min(Math.floor(units), Math.max(totalBits - 1, 0));
  const progress = totalBits > 0 ? Math.min(100, (units / totalBits) * 100) : 0;

  const frameMs = (framing.frameBits / rate) * 1000;
  const charMs = ((framing.frameBits + gapBits) / rate) * 1000;
  const totalMs = (totalBits / rate) * 1000;
  const elapsedMs = (units / rate) * 1000;
  const extraBits = totalBits - framing.dataBits;

  const receivedChars = framing.frames.filter((frame) => units >= frame.endIndex + 1).length;
  const receivedText = framing.frames
    .slice(0, receivedChars)
    .map((frame) => frame.char)
    .join('');

  const summary = useMemo<SyncSummary>(
    () => ({
      overheadPct: framing.frameOverheadPct,
      totalBits,
      timeMs: totalMs,
      extraBits,
    }),
    [framing.frameOverheadPct, totalBits, totalMs, extraBits],
  );

  useEffect(() => {
    onSummary(summary);
  }, [summary, onSummary]);

  return (
    <div className="lab-grid">
      <aside className="lab-side">
        <Panel
          title="Trama y temporización"
          subtitle="Delimitación de cada carácter"
          icon={<SlidersHorizontal size={15} aria-hidden />}
        >
          <Field
            label="Mensaje"
            value={`${text.length}/${MAX_CHARS}`}
            htmlFor="async-message"
            hint="Cada carácter se transmite en una trama independiente."
          >
            <input
              id="async-message"
              className="input input--mono"
              value={text}
              maxLength={MAX_CHARS}
              onChange={(event) => setText(sanitizeText(event.target.value, MAX_CHARS))}
              placeholder="Escribe un mensaje…"
            />
          </Field>

          <Field label="Bits de parada">
            <Segmented
              options={STOP_OPTIONS}
              value={stopBits === 2 ? '2' : '1'}
              onChange={(value) => setStopBits(value === '2' ? 2 : 1)}
              ariaLabel="Bits de parada"
            />
          </Field>

          <Slider
            label="Separación entre caracteres"
            value={gapBits}
            min={0}
            max={4}
            step={1}
            onChange={setGapBits}
            format={(value) => `${value} bit${value === 1 ? '' : 's'}`}
            minLabel="sin reposo"
            maxLabel="4 bits"
            hint="Bits de reposo (nivel 1) entre el final de una trama y el inicio de la siguiente."
          />

          <RateSelector value={rate} onChange={setRate} options={[600, 1200, 2400, 4800]} />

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
            El bit de <strong>inicio (0)</strong> rompe el reposo y permite al receptor alinearse con
            cada carácter. Los bits de <strong>parada (1)</strong> cierran la trama y la separación
            mantiene la línea en marca hasta el siguiente inicio.
          </Callout>
        </Panel>
      </aside>

      <div className="lab-col">
        <div className="stage">
          <div className="stage__head">
            <span className="stage__title">
              <Waves size={13} aria-hidden /> Tramas asíncronas
            </span>
            <div className="stage__meta">
              <Badge tone="amber">ASÍNCRONA</Badge>
              <span>t = {formatMs(elapsedMs)} teórico</span>
            </div>
          </div>

          <div className="stage__body">
            {framing.frames.length === 0 ? (
              <div className="empty">Escribe al menos un carácter para construir las tramas.</div>
            ) : (
              <>
                <div className="spread mb-12">
                  <span className="field__label">Tramas en la línea</span>
                  <span className="text-xs muted mono">S = inicio · D = dato · P = parada</span>
                </div>

                <AsyncFrameStrip frames={framing.frames} cursor={cursor} />

                <Legend
                  items={[
                    { label: 'Inicio (0)', swatch: 'start' },
                    { label: 'Datos', swatch: 'data' },
                    { label: 'Parada (1)', swatch: 'stop' },
                    { label: 'Reposo', swatch: 'idle' },
                  ]}
                />

                <div className="mt-16">
                  <div className="spread mb-12">
                    <span className="field__label">Nivel de línea</span>
                    <span className="text-xs muted mono">cursor sobre el bit actual</span>
                  </div>
                  <BitWaveform bits={framing.lineBits} cursor={Math.min(units, totalBits)} />
                </div>

                <div className="mt-16">
                  <Receiver
                    text={receivedText}
                    receivedChars={receivedChars}
                    totalChars={framing.frames.length}
                    running={runner.running}
                    complete={runner.complete}
                    runningHint="El receptor detecta el inicio y muestrea los 8 bits de datos de cada trama."
                    idleHint="El receptor espera un flanco de inicio para sincronizarse con el próximo carácter."
                    completeHint="Todas las tramas fueron delimitadas y decodificadas."
                  />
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
                  progressLabel="Avance de las tramas"
                />
              </>
            )}
          </div>

          <div className="stage__foot">
            <span>
              Trama: 1 inicio + 8 datos + {stopBits} parada
              {stopBits === 1 ? '' : 's'} = {framing.frameBits} bits
            </span>
            <span>
              Con separación: {formatMs(charMs)} por carácter · {formatMs(frameMs)} sin reposo
            </span>
          </div>
        </div>

        <div className="lab-results">
          <Panel
            title="Resultados del experimento"
            subtitle="Estructura de la trama y tiempo en línea"
            icon={<Gauge size={15} aria-hidden />}
          >
            <StatGrid>
              <Stat label="Caracteres" value={framing.frames.length} hint="tramas independientes" />
              <Stat
                label="Bits de datos"
                value={framing.dataBits}
                unit="bits"
                hint="8 por carácter"
              />
              <Stat
                label="Bits en línea"
                value={totalBits}
                unit="bits"
                hint="incluye inicio, parada y reposo"
              />
              <Stat
                label="Sobrecarga de trama"
                value={formatPercent(framing.frameOverheadPct, 0)}
                tone="amber"
                hint="sin contar el reposo"
              />
              <Stat
                label="Tiempo en línea"
                value={formatMs(totalMs)}
                tone="blue"
                hint={`a ${formatBitrate(rate)}`}
              />
              <Stat
                label="Caracteres recibidos"
                value={`${receivedChars}/${framing.frames.length}`}
                tone="accent"
                hint="según el avance"
              />
            </StatGrid>

            <div className="mt-12">
              <KeyValue
                k="Estructura"
                v={`1 inicio + 8 datos + ${stopBits} parada`}
              />
              <KeyValue k="Reposo entre tramas" v={`${gapBits} bit${gapBits === 1 ? '' : 's'}`} />
              <KeyValue k="Tiempo por carácter" v={formatMs(charMs)} />
              <KeyValue k="Bits de sobrecarga" v={`${extraBits} bits`} />
              <KeyValue k="Tasa nominal" v={formatBitrate(rate)} />
            </div>
          </Panel>

          <Panel
            title="Interpretación técnica"
            subtitle="Por qué la asíncrona delimita cada carácter"
            icon={<FileText size={15} aria-hidden />}
          >
            <div className="stack">
              <p className="text-sm dim">
                Cada carácter se envía en una trama propia de{' '}
                <strong>{framing.frameBits} bits</strong>: un inicio, ocho datos y {stopBits} de
                parada. Para {framing.frames.length} carácter
                {framing.frames.length === 1 ? '' : 'es'} la línea transporta{' '}
                <strong>{totalBits} bits</strong>, de los cuales {framing.dataBits} son información.
              </p>

              <p className="text-sm dim">
                La sobrecarga de trama es{' '}
                <strong>{formatPercent(framing.frameOverheadPct, 0)}</strong> porque se añaden{' '}
                {framing.frameBits - 8} bits de control por cada ocho de datos. La separación de{' '}
                {gapBits} bit{gapBits === 1 ? '' : 's'} no forma parte de la trama, pero sí del
                tiempo total: eleva el tiempo por carácter a <strong>{formatMs(charMs)}</strong>.
              </p>

              <p className="text-sm dim">
                El receptor no comparte un reloj continuo con el transmisor: detecta el flanco de
                inicio y muestrea los ocho bits siguientes. Esa es la ventaja de la asíncrona
                (simplicidad y rearme por carácter) y también su costo (sobrecarga constante).
              </p>

              <Callout tone="warn">
                El tiempo en línea se calcula como bits totales ÷ tasa nominal. La animación se
                acelera para poder observarla; no es una medición física del enlace.
              </Callout>

              <div className="inline text-xs muted" style={{ gap: 10 }}>
                <Timer size={12} aria-hidden />
                Cambia los bits de parada o la separación y repite la prueba para comparar la
                sobrecarga.
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
