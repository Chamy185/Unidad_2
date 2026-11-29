import type { ReactNode } from 'react';
import { Target } from 'lucide-react';

interface LabHeaderProps {
  eyebrow: string;
  title: string;
  lead: string;
  objective: ReactNode;
  tags?: string[];
}

export function LabHeader({ eyebrow, title, lead, objective, tags }: LabHeaderProps) {
  return (
    <>
      <header className="lab-head">
        <div>
          <p className="lab-head__eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="lab-head__lead">{lead}</p>
        </div>
        {tags && tags.length > 0 ? (
          <div className="lab-head__tags">
            {tags.map((tag) => (
              <span className="badge" key={tag}>
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </header>

      <div className="objective">
        <span className="objective__icon">
          <Target size={16} strokeWidth={2} aria-hidden />
        </span>
        <div>
          <p className="objective__label">Objetivo del experimento</p>
          <p className="objective__text">{objective}</p>
        </div>
      </div>
    </>
  );
}
