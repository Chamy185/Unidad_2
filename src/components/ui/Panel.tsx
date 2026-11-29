import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

interface PanelProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  bodyClassName?: string;
  flush?: boolean;
  id?: string;
}

export function Panel({
  title,
  subtitle,
  icon,
  actions,
  children,
  footer,
  className,
  bodyClassName,
  flush,
  id,
}: PanelProps) {
  return (
    <section className={cx('panel', className)} id={id}>
      <header className="panel__head">
        {icon ? <span className="panel__icon">{icon}</span> : null}
        <div className="panel__titles">
          <h2 className="panel__title">{title}</h2>
          {subtitle ? <p className="panel__sub">{subtitle}</p> : null}
        </div>
        {actions ? <div className="panel__actions">{actions}</div> : null}
      </header>
      <div className={cx('panel__body', flush && 'panel__body--flush', bodyClassName)}>
        {children}
      </div>
      {footer ? <footer className="panel__foot">{footer}</footer> : null}
    </section>
  );
}
