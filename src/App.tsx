import { useEffect, useState } from 'react';
import { AppHeader } from './components/layout/AppHeader';
import { MODULES, Sidebar } from './components/layout/Sidebar';
import type { ModuleId } from './components/layout/Sidebar';
import { DirectionsLab } from './modules/directions/DirectionsLab';
import { ModesLab } from './modules/modes/ModesLab';
import { SyncLab } from './modules/sync/SyncLab';

export default function App() {
  const [active, setActive] = useState<ModuleId>('directions');
  const [navOpen, setNavOpen] = useState(false);

  const activeModule = MODULES.find((module) => module.id === active) ?? MODULES[0];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [active]);

  useEffect(() => {
    if (!navOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNavOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navOpen]);

  const select = (id: ModuleId) => {
    setActive(id);
    setNavOpen(false);
  };

  return (
    <div className="app">
      <Sidebar active={active} onSelect={select} open={navOpen} />
      {navOpen ? (
        <div className="sidebar__scrim" onClick={() => setNavOpen(false)} aria-hidden />
      ) : null}

      <div className="app__main">
        <AppHeader title={activeModule.title} onOpenNav={() => setNavOpen(true)} />

        <main className="content">
          <div key={active} className="module-view">
            {active === 'directions' ? <DirectionsLab /> : null}
            {active === 'modes' ? <ModesLab /> : null}
            {active === 'sync' ? <SyncLab /> : null}
          </div>

          <footer className="app-foot">
            <span>NetLab · Laboratorio interactivo de transmisión de datos</span>
            <span>Unidad 2 · Medios de transmisión y sus características</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
