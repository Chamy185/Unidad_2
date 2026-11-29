import { Callout } from '../../components/ui/Callout';
import { TimeBars } from '../../components/viz/TimeBars';
import { formatMs } from '../../lib/format';

interface ModesComparisonProps {
  serialMs: number;
  parallelMs: number;
  chars: number;
}

export function ModesComparison({ serialMs, parallelMs, chars }: ModesComparisonProps) {
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div>
        <div className="field__label mb-12">
          Tiempo teórico para el mensaje actual ({chars} carácter{chars === 1 ? '' : 'es'})
        </div>
        <TimeBars
          ariaLabel="Comparación de tiempos entre transmisión serie y paralela"
          items={[
            { label: 'Serie', value: serialMs, display: formatMs(serialMs), tone: 'blue' },
            {
              label: 'Paralelo',
              value: parallelMs,
              display: formatMs(parallelMs),
              tone: 'accent',
            },
          ]}
        />
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Criterio</th>
              <th>Transmisión serie</th>
              <th>Transmisión paralelo</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>Líneas de datos</strong>
              </td>
              <td>1 conducto compartido por todos los bits.</td>
              <td>8 conductos, uno por bit (D0…D7).</td>
            </tr>
            <tr>
              <td>
                <strong>Orden de los bits</strong>
              </td>
              <td>Secuencial: un bit después de otro.</td>
              <td>Simultáneo: los 8 bits del carácter a la vez.</td>
            </tr>
            <tr>
              <td>
                <strong>Tiempo para n bits</strong>
              </td>
              <td className="table__mono">t = n / R</td>
              <td className="table__mono">t = n / (8R)</td>
            </tr>
            <tr>
              <td>
                <strong>Velocidad relativa</strong>
              </td>
              <td>1×</td>
              <td>8× en el modelo ideal.</td>
            </tr>
            <tr>
              <td>
                <strong>Riesgo de desfase</strong>
              </td>
              <td>No aplica: hay una sola línea.</td>
              <td>Posible skew entre las ocho líneas.</td>
            </tr>
            <tr>
              <td>
                <strong>Costo de cableado</strong>
              </td>
              <td>Bajo.</td>
              <td>Ocho veces más conductores.</td>
            </tr>
            <tr>
              <td>
                <strong>Uso típico</strong>
              </td>
              <td>Enlaces de mayor distancia.</td>
              <td>Trayectos cortos y buses internos.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout tone="info">
        <strong className="callout__title">Alcance del modelo</strong>
        Los tiempos son estimaciones conceptuales con tasa constante y sin bits de control. La
        transmisión paralela real añade desfase entre líneas y no siempre alcanza la mejora teórica
        de 8×.
      </Callout>
    </div>
  );
}
