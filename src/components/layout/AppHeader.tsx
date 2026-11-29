import { ChevronRight, Menu } from 'lucide-react';

interface AppHeaderProps {
  title: string;
  onOpenNav: () => void;
}

export function AppHeader({ title, onOpenNav }: AppHeaderProps) {
  return (
    <header className="topbar">
      <button
        type="button"
        className="topbar__menu"
        aria-label="Abrir navegación"
        onClick={onOpenNav}
      >
        <Menu size={18} aria-hidden />
      </button>

      <div className="topbar__crumbs">
        <span>NetLab</span>
        <ChevronRight size={12} className="topbar__sep" aria-hidden />
        <strong>{title}</strong>
      </div>

      <div className="topbar__right">
        <span className="status-chip">
          <span className="status-dot" aria-hidden />
          <span>Simulador activo</span>
        </span>
        <span className="version-chip">v1.0 · U2</span>
      </div>
    </header>
  );
}
