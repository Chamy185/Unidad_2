import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';

interface ExecControlsProps {
  progress: number;
  running: boolean;
  complete: boolean;
  started: boolean;
  disabled?: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  progressLabel?: string;
}

/** Controles de ejecución comunes a los experimentos. */
export function ExecControls({
  progress,
  running,
  complete,
  started,
  disabled,
  onStart,
  onPause,
  onReset,
  progressLabel = 'Avance del experimento',
}: ExecControlsProps) {
  return (
    <div className="exec-bar">
      <div className="exec-bar__progress">
        <ProgressBar
          value={progress}
          label={progressLabel}
          valueLabel={`${progress.toFixed(0)} %`}
        />
      </div>
      <div className="btn-row">
        <Button
          variant="primary"
          icon={<Play size={13} aria-hidden />}
          onClick={onStart}
          disabled={running || disabled}
        >
          {complete ? 'Repetir' : started ? 'Reanudar' : 'Iniciar'}
        </Button>
        <Button icon={<Pause size={13} aria-hidden />} onClick={onPause} disabled={!running}>
          Pausar
        </Button>
        <Button variant="ghost" icon={<RotateCcw size={13} aria-hidden />} onClick={onReset}>
          Reiniciar
        </Button>
      </div>
    </div>
  );
}
