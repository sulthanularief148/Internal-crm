import type { ReactNode } from 'react';

/**
 * Every page starts on the frame with one plain sentence, its heading,
 * that says where things stand. The work itself lies on the sheet below.
 */
export function Page({ title, before, actions, band, children }: { title: ReactNode; before?: ReactNode; actions?: ReactNode; band?: ReactNode; children: ReactNode }) {
  return (
    <>
      <header className="band on-frame">
        {before && <div className="mb-2 text-sm font-medium text-on-frame-2">{before}</div>}
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
          <h1 className="statement">{title}</h1>
          {actions && <div className="flex flex-wrap gap-2 empty:hidden">{actions}</div>}
        </div>
        {band && <div className="mt-6">{band}</div>}
      </header>
      <main id="main" className="sheet-page">{children}</main>
    </>
  );
}

/** A part of a page with its own heading. */
export function Part({ title, aside, children, className = '', id }: { title: ReactNode; aside?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section className={className} id={id}>
      <div className="mb-3 flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2>{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** An empty place that says what goes there and how to fill it. */
export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-[20px] border border-dashed border-line-2 px-5 py-8">
      <p className="font-head text-base font-semibold text-text">{title}</p>
      {children && <p className="mt-1 max-w-[52ch]">{children}</p>}
      {action && <div className="mt-4 empty:hidden">{action}</div>}
    </div>
  );
}
