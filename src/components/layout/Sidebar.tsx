import { ArrowLeftRight, Binary, Network, Timer } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cx } from '../../lib/cx';

export type ModuleId = 'directions' | 'modes' | 'sync';

export const MODULES: Array<{
  id: ModuleId;
  title: string;
  desc: string;
  icon: LucideIcon;
  num: string;
}> = [
  {
    id: 'directions',
    title: 'Sentidos de transmisión',
    desc: 'Simplex, half-duplex y full-duplex',
    icon: ArrowLeftRight,
    num: '01',
  },
  {
    id: 'modes',
    title: 'Modos de transmisión',
    desc: 'Serie y paralelo',
    icon: Binary,
    num: '02',
  },
  {
    id: 'sync',
    title: 'Sincronización',
    desc: 'Asíncrona, síncrona e isócrona',
    icon: Timer,
    num: '03',
  },
];

interface SidebarProps {
  active: ModuleId;
  onSelect: (id: ModuleId) => void;
  open: boolean;
}

export function Sidebar({ active, onSelect, open }: SidebarProps) {
  return (
    <aside className={cx('sidebar', open && 'sidebar--open')} aria-label="Navegación principal">
      <div className="sidebar__brand">
        <span className="brand-mark" aria-hidden>
          <Network size={22} strokeWidth={1.8} />
        </span>
        <div>
          <p className="brand-name">
            Net<span>Lab</span>
          </p>
          <span className="brand-sub">Transmisión de datos</span>
        </div>
      </div>

      <nav className="sidebar__nav">
        <p className="nav-label">Experimentos</p>
        {MODULES.map((module) => {
          const Icon = module.icon;
          return (
            <button
              key={module.id}
              type="button"
              className={cx('nav-item', module.id === active && 'nav-item--active')}
              onClick={() => onSelect(module.id)}
              aria-current={module.id === active ? 'page' : undefined}
            >
              <span className="nav-item__icon">
                <Icon size={15} strokeWidth={1.9} aria-hidden />
              </span>
              <span className="nav-item__text">
                <span className="nav-item__title">{module.title}</span>
                <span className="nav-item__desc">{module.desc}</span>
              </span>
              <span className="nav-item__num">{module.num}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__unit">
          <div className="sidebar__unit-top">
            <span className="sidebar__unit-label">Unidad 2</span>
            <span className="led led--ok" aria-hidden />
          </div>
          <p className="sidebar__unit-title">Medios de transmisión y sus características</p>
          <p className="sidebar__unit-meta">NetLab v1.0 · 3 módulos</p>
        </div>
      </div>
    </aside>
  );
}
