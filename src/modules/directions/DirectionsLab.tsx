import { useEffect, useState } from 'react';
import {
  Activity,
  FileText,
  Info,
  Network,
  RotateCcw,
  ScrollText,
  SlidersHorizontal,
  Timer,
  X,
} from 'lucide-react';
import { LabHeader } from '../../components/labs/LabHeader';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Callout } from '../../components/ui/Callout';
import { Field } from '../../components/ui/Field';
import { KeyValue } from '../../components/ui/Legend';
import { Panel } from '../../components/ui/Panel';
import { RateSelector } from '../../components/ui/RateSelector';
import { Segmented } from '../../components/ui/Segmented';
import type { SegmentedOption } from '../../components/ui/Segmented';
import { Slider } from '../../components/ui/Slider';
import { Stat, StatGrid } from '../../components/ui/Stat';
import { ChannelTimeline } from '../../components/viz/ChannelTimeline';
import type { TimelineEntry } from '../../components/viz/ChannelTimeline';
import { useRafLoop } from '../../hooks/useRafLoop';
import { sanitizeText } from '../../lib/bits';
import { cx } from '../../lib/cx';
import { formatBitrate, formatMs, formatSeconds } from '../../lib/format';
import { DeviceCard } from './DeviceCard';
import { DirectionsComparison } from './DirectionsComparison';
import { LinkStage } from './LinkStage';
import { DIRECTION_META } from './types';
import type { DeviceId, Direction } from './types';
import { useDirectionsLab } from './useDirectionsLab';

const MAX_MESSAGE = 40;

const MODE_OPTIONS: Array<SegmentedOption<Direction>> = [
  { value: 'SPX', label: 'Simplex', sub: 'SPX' },
  { value: 'HDX', label: 'Half-duplex', sub: 'HDX' },
  { value: 'FDX', label: 'Full-duplex', sub: 'FDX' },
];

export function DirectionsLab() {
  const [state, dispatch] = useDirectionsLab();
  const [rate, setRate] = useState(9600);
  const [speed, setSpeed] = useState(1);

  useRafLoop(state.packets.length > 0, (dt) => dispatch({ type: 'tick', dt }));

  useEffect(() => {
    const notice = state.notice;
    if (!notice) return;
    const timer = window.setTimeout(() => {
      dispatch({ type: 'dismiss-notice', id: notice.id });
    }, 5200);
    return () => window.clearTimeout(timer);
  }, [state.notice]);

  const meta = DIRECTION_META[state.mode];
  const run = state.runs[state.mode];
  const delivered = run.sentAB + run.sentBA;
  const anyBusy = state.packets.length > 0;
  const aSending = state.packets.some((packet) => packet.from === 'A');
  const bSending = state.packets.some((packet) => packet.from === 'B');
  const aReceiving = state.packets.some((packet) => packet.to === 'A');
  const bReceiving = state.packets.some((packet) => packet.to === 'B');

  const canA = state.mode === 'FDX' ? !aSending : !anyBusy;
  const canB = state.mode === 'SPX' ? false : state.mode === 'FDX' ? !bSending : !anyBusy;

  const activeSender = state.packets[0]?.from;

  const reasonA =
    state.mode === 'SPX'
      ? 'Simplex: el canal está ocupado por la trama en curso.'
      : state.mode === 'HDX'
        ? activeSender === 'B'
          ? 'Half-duplex: B está transmitiendo; espera el turno.'
          : 'Half-duplex: el canal está ocupado por A.'
        : 'Full-duplex: el canal A→B está ocupado.';

  const reasonB =
    state.mode === 'SPX'
      ? 'Simplex: B no dispone de canal de retorno.'
      : state.mode === 'HDX'
        ? activeSender === 'A'
          ? 'Half-duplex: A está transmitiendo; B debe escuchar.'
          : 'Half-duplex: el canal está ocupado por B.'
        : 'Full-duplex: el canal B→A está ocupado.';

  const handleSend = (from: DeviceId, text: string) => {
    const clean = sanitizeText(text, MAX_MESSAGE);
    if (!clean) return;
    const bits = clean.length * 8;
    const theoreticalMs = (bits / rate) * 1000;
    const animMs = (650 + clean.length * 40) / speed;
    dispatch({ type: 'send', from, text: clean, bits, animMs, theoreticalMs });
  };

  const theoreticalTotal = run.log
    .filter((entry) => entry.status === 'ok')
    .reduce((sum, entry) => sum + entry.theoreticalMs, 0);

  const lastOk = run.log.find((entry) => entry.status === 'ok');
  const scale =
    lastOk && lastOk.theoreticalMs > 0
      ? (lastOk.endMs - lastOk.startMs) / lastOk.theoreticalMs
      : null;

  const timelineEntries: TimelineEntry[] = [
    ...run.log
      .filter((entry) => entry.status === 'ok')
      .map((entry) => ({
        id: `log-${entry.id}`,
        direction: entry.from === 'A' ? ('forward' as const) : ('reverse' as const),
        label: entry.text.length > 20 ? `${entry.text.slice(0, 20)}…` : entry.text,
        startMs: entry.startMs,
        endMs: entry.endMs,
      })),
    ...state.packets.map((packet) => ({
      id: `pkt-${packet.id}`,
      direction: packet.from === 'A' ? ('forward' as const) : ('reverse' as const),
      label: packet.text.length > 20 ? `${packet.text.slice(0, 20)}…` : packet.text,
      startMs: packet.startMs,
      endMs: packet.startMs + packet.animMs * packet.progress,
      live: true,
    })),
  ];

  return (
    <div className="module-view">
      <LabHeader
        eyebrow="Módulo 01 · Unidad 2"
        title="Sentidos de transmisión"
        lead="Configura un enlace punto a punto y comprueba cómo cambia el flujo de datos según exista uno o dos sentidos de comunicación."
        objective={
          <>
            Experimentar con los sentidos <strong>simplex</strong>, <strong>half-duplex</strong> y{' '}
            <strong>full-duplex</strong>, verificando qué dispositivo puede transmitir en cada
            momento y cómo se comporta el canal cuando ambos extremos intentan comunicarse.
          </>
        }
        tags={['SPX', 'HDX', 'FDX', 'Enlace punto a punto']}
      />

      <div className="lab-grid">
        <aside className="lab-side">
          <Panel
            title="Parámetros del enlace"
            subtitle="Sentido, tasa nominal y escala de la animación"
            icon={<SlidersHorizontal size={15} aria-hidden />}
          >
            <Field label="Sentido de transmisión">
              <Segmented
                options={MODE_OPTIONS}
                value={state.mode}
                onChange={(mode) => dispatch({ type: 'set-mode', mode })}
                ariaLabel="Sentido de transmisión"
                large
              />
            </Field>

            <RateSelector value={rate} onChange={setRate} />

            <Slider
              label="Velocidad de animación"
              value={speed}
              min={0.5}
              max={2.5}
              step={0.25}
              onChange={setSpeed}
              format={(value) => `${value.toFixed(2)}×`}
              minLabel="0.5×"
              maxLabel="2.5×"
              hint="Solo afecta la duración visual de las tramas; no modifica el tiempo teórico calculado."
            />

            <div className="divider" />

            <div className="stack stack--sm">
              <span className="field__label">Reglas del modo</span>
              <ul className="rules">
                {meta.rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>

            <div className="mt-12">
              <Callout tone="info">{meta.description}</Callout>
            </div>

            <div className="mt-12">
              <Button
                wide
                variant="danger"
                icon={<RotateCcw size={14} aria-hidden />}
                onClick={() => dispatch({ type: 'reset' })}
              >
                Reiniciar experimento
              </Button>
            </div>
          </Panel>
        </aside>

        <div className="lab-col">
          <div className="stage">
            <div className="stage__head">
              <span className="stage__title">
                <Network size={13} aria-hidden /> Escenario punto a punto
              </span>
              <div className="stage__meta">
                <Badge tone="accent">{meta.short}</Badge>
                <span>t = {formatSeconds(state.clockMs)}</span>
              </div>
            </div>

            <div className="stage__body">
              <div className="topology">
                <DeviceCard
                  id="A"
                  role="Nodo A · extremo 1"
                  status={aSending ? 'tx' : aReceiving ? 'rx' : 'idle'}
                  sent={run.sentAB}
                  received={run.sentBA}
                  canTransmit={canA}
                  blockReason={reasonA}
                  onSend={(text) => handleSend('A', text)}
                  maxLength={MAX_MESSAGE}
                  defaultText="Hola, nodo B"
                />
                <LinkStage mode={state.mode} packets={state.packets} />
                <DeviceCard
                  id="B"
                  role="Nodo B · extremo 2"
                  status={bSending ? 'tx' : bReceiving ? 'rx' : 'idle'}
                  sent={run.sentBA}
                  received={run.sentAB}
                  canTransmit={canB}
                  blockReason={reasonB}
                  onSend={(text) => handleSend('B', text)}
                  maxLength={MAX_MESSAGE}
                  defaultText="Recibido, A"
                />
              </div>
            </div>

            {state.notice ? (
              <div className="toast" role="status">
                <Info size={15} style={{ color: 'var(--amber)', flex: 'none', marginTop: 1 }} aria-hidden />
                <div>
                  <strong>Transmisión rechazada</strong>
                  <p>{state.notice.text}</p>
                </div>
                <button
                  type="button"
                  className="toast__close"
                  aria-label="Cerrar aviso"
                  onClick={() => dispatch({ type: 'dismiss-notice', id: state.notice!.id })}
                >
                  <X size={13} aria-hidden />
                </button>
              </div>
            ) : null}

            <div className="stage__foot">
              <span>
                Tasa nominal {formatBitrate(rate)} · cada trama ocupa {state.mode === 'FDX' ? 2 : 1}{' '}
                canal{state.mode === 'FDX' ? 'es' : ''}
              </span>
              <span>
                Escala visual {scale ? `×${scale.toFixed(0)}` : '—'} · los tiempos del registro son
                teóricos
              </span>
            </div>
          </div>

          <Panel
            title="Registro de transmisiones"
            subtitle={`Tiempo · sentido · mensaje · duración teórica (${meta.short})`}
            icon={<ScrollText size={15} aria-hidden />}
            flush
            actions={<Badge>{run.log.length} eventos</Badge>}
          >
            {run.log.length === 0 ? (
              <div className="empty" style={{ margin: 14 }}>
                Aún no hay actividad en este sentido. Envía un mensaje desde los controles de los
                dispositivos.
              </div>
            ) : (
              <div className="log">
                {run.log.map((entry) => (
                  <div
                    className={cx('log__row', entry.status === 'blocked' && 'log__row--blocked')}
                    key={entry.id}
                  >
                    <span className="log__time">{(entry.startMs / 1000).toFixed(1)} s</span>
                    <span className={cx('log__dir', entry.from === 'B' && 'log__dir--reverse')}>
                      {entry.from} → {entry.to}
                    </span>
                    <span className="log__msg">
                      {entry.status === 'blocked' ? `Rechazado: ${entry.text}` : entry.text}
                    </span>
                    <span className="log__meta">
                      {entry.status === 'ok'
                        ? `${entry.bits} b · ${formatMs(entry.theoreticalMs)}`
                        : 'sin transmisión'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <div className="lab-results">
            <Panel
              title="Actividad del canal"
              subtitle="Ocupación del enlace durante la sesión"
              icon={<Activity size={15} aria-hidden />}
            >
              <ChannelTimeline
                entries={timelineEntries}
                nowMs={state.clockMs}
                forwardLabel="A → B"
                reverseLabel="B → A"
                reverseDisabled={state.mode === 'SPX'}
              />

              <div className="divider" />

              <StatGrid>
                <Stat
                  label="Mensajes entregados"
                  value={delivered}
                  tone="accent"
                  hint={`A→B ${run.sentAB} · B→A ${run.sentBA}`}
                />
                <Stat
                  label="Bits transferidos"
                  value={run.bits}
                  unit="bits"
                  hint="8 bits por carácter"
                />
                <Stat
                  label="Canal ocupado"
                  value={formatMs(run.busyMs)}
                  hint="tiempo de animación"
                />
                <Stat
                  label="Tiempo teórico"
                  value={formatMs(theoreticalTotal)}
                  hint={`a ${formatBitrate(rate)}`}
                  tone="blue"
                />
                <Stat
                  label="Intentos rechazados"
                  value={run.blocked}
                  hint="sin acceso al canal"
                  tone="amber"
                />
                <Stat
                  label="Simultaneidad"
                  value={formatMs(run.simultaneousMs)}
                  hint="ambos sentidos activos"
                  tone="violet"
                />
              </StatGrid>

              <div className="mt-12">
                <KeyValue k="Sentido configurado" v={`${meta.label} (${meta.short})`} />
                <KeyValue k="Canales independientes" v={state.mode === 'FDX' ? '2' : '1'} />
                <KeyValue
                  k="Transmisión simultánea"
                  v={state.mode === 'FDX' ? 'permitida' : 'no permitida'}
                  accent={state.mode === 'FDX'}
                />
              </div>
            </Panel>

            <Panel
              title="Interpretación técnica"
              subtitle="Lectura de los resultados de la sesión"
              icon={<FileText size={15} aria-hidden />}
            >
              <div className="stack">
                {state.mode === 'SPX' ? (
                  <p className="text-sm dim">
                    El enlace simplex tiene un solo sentido: A transmite y B recibe. En esta sesión
                    se entregaron <strong>{delivered}</strong> trama{delivered === 1 ? '' : 's'} y se
                    rechazaron <strong>{run.blocked}</strong> solicitud
                    {run.blocked === 1 ? '' : 'es'}. Cada rechazo corresponde a un intento que el
                    canal unidireccional no puede atender, ya sea porque B no tiene retorno o porque
                    el canal estaba ocupado.
                  </p>
                ) : state.mode === 'HDX' ? (
                  <p className="text-sm dim">
                    El half-duplex comparte un único canal: se entregaron{' '}
                    <strong>{delivered}</strong> trama{delivered === 1 ? '' : 's'} (
                    {run.sentAB} de A→B y {run.sentBA} de B→A) y se rechazaron{' '}
                    <strong>{run.blocked}</strong> solicitud{run.blocked === 1 ? '' : 'es'} por falta
                    de turno. La simultaneidad acumulada es <strong>0 ms</strong> porque mientras un
                    extremo transmite, el otro solo puede escuchar.
                  </p>
                ) : (
                  <p className="text-sm dim">
                    El full-duplex usa dos canales independientes. Se entregaron{' '}
                    <strong>{delivered}</strong> trama{delivered === 1 ? '' : 's'} y el enlace
                    permaneció <strong>{formatMs(run.simultaneousMs)}</strong> con ambos sentidos
                    activos al mismo tiempo, algo que no puede ocurrir en HDX. Los{' '}
                    <strong>{run.blocked}</strong> rechazo{run.blocked === 1 ? '' : 's'} corresponden
                    a intentos de reutilizar un canal que ya estaba ocupado en ese sentido.
                  </p>
                )}

                <p className="text-sm dim">
                  Con una tasa nominal de <strong>{formatBitrate(rate)}</strong>, una trama de{' '}
                  <strong>n</strong> bits tarda <span className="mono">t = n / R</span>. El registro
                  muestra ese cálculo para cada mensaje; el tiempo teórico acumulado de las tramas
                  entregadas es <strong>{formatMs(theoreticalTotal)}</strong>.
                </p>

                <Callout tone="warn">
                  La animación se reproduce a una escala mucho mayor que el tiempo calculado
                  (factor visual {scale ? `×${scale.toFixed(0)}` : 'variable'}) para que el
                  desplazamiento sea observable. Los valores del registro son estimaciones
                  conceptuales basadas en la tasa nominal, no mediciones físicas del enlace.
                </Callout>

                <div className="inline text-xs muted" style={{ gap: 10 }}>
                  <Timer size={12} aria-hidden />
                  Cambia de sentido y repite la prueba: el registro de cada modo se conserva.
                </div>
              </div>
            </Panel>
          </div>
        </div>
      </div>

      <section className="lab-compare">
        <Panel
          title="Comparación de los tres sentidos"
          subtitle="Comportamiento del canal y actividad registrada en esta sesión"
          icon={<Network size={15} aria-hidden />}
        >
          <DirectionsComparison runs={state.runs} active={state.mode} />
        </Panel>
      </section>
    </div>
  );
}
