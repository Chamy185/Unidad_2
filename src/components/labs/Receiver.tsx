import { ArrowDownToLine } from 'lucide-react';

interface ReceiverProps {
  text: string;
  receivedChars: number;
  totalChars: number;
  running: boolean;
  complete: boolean;
  label?: string;
  runningHint?: string;
  idleHint?: string;
  completeHint?: string;
}

/** Buffer de recepción compartido por los experimentos. */
export function Receiver({
  text,
  receivedChars,
  totalChars,
  running,
  complete,
  label = 'Buffer del receptor',
  runningHint = 'El receptor acumula los bits necesarios antes de decodificar cada carácter.',
  idleHint = 'Inicia la transmisión para llenar el buffer.',
  completeHint = 'Todos los caracteres fueron decodificados.',
}: ReceiverProps) {
  return (
    <div className="receiver">
      <div className="receiver__head">
        <span className="inline" style={{ gap: 5 }}>
          <ArrowDownToLine size={11} aria-hidden /> {label}
        </span>
        <span>
          {receivedChars} / {totalChars} caracteres
        </span>
      </div>
      {text.length > 0 ? (
        <p className="receiver__text">
          {text}
          {running ? <span className="receiver__caret" aria-hidden /> : null}
        </p>
      ) : (
        <p className="receiver__text receiver__text--empty">
          {complete ? 'Transmisión finalizada.' : 'En espera de bits completos…'}
        </p>
      )}
      <div className="inline text-xs muted mt-8">
        {complete ? completeHint : running ? runningHint : idleHint}
      </div>
    </div>
  );
}
