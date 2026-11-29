import type { ReactNode } from 'react';

interface LegendItem {
  label: string;
  swatch?: 'accent' | 'start' | 'data' | 'stop' | 'idle' | 'blue' | 'amber' | 'violet';
}

export function Legend({ items }: { items: LegendItem[] }) {
  return (
    <div className="legend">
      {items.map((item) => (
        <span className="legend__item" key={item.label}>
          <span className={`legend__swatch legend__swatch--${item.swatch ?? 'accent'}`} />
          {item.label}
        </span>
      ))}
    </div>
  );
}

export function KeyValue({ k, v, accent }: { k: string; v: ReactNode; accent?: boolean }) {
  return (
    <div className="kv">
      <span className="kv__k">{k}</span>
      <span className={accent ? 'kv__v kv__v--accent' : 'kv__v'}>{v}</span>
    </div>
  );
}
