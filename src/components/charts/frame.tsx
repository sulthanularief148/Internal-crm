import type { ReactNode } from 'react';

/** The quiet lines and numbers behind upright bars. */
export function Plot({ ticks, format, height = 180, children, labels, label }: { ticks: number[]; format: (n: number) => string; height?: number; children: ReactNode; labels: ReactNode; label: string }) {
  const top = ticks[ticks.length - 1] || 1;
  return (
    <div role="group" aria-label={label} className="grid grid-cols-[auto_1fr] gap-x-2">
      <div className="relative num text-right text-[0.71875rem] text-faint" style={{ height }} aria-hidden="true">
        <span className="invisible block h-0">{ticks.map(format).reduce((a, b) => (b.length > a.length ? b : a), '')}</span>
        {ticks.map((t) => (
          <span key={t} className="absolute right-0 translate-y-1/2 leading-none" style={{ bottom: `${(t / top) * 100}%` }}>{format(t)}</span>
        ))}
      </div>
      <div className="relative" style={{ height }}>
        {ticks.map((t) => <span key={t} className={`absolute inset-x-0 border-t ${t === 0 ? 'border-line-2' : 'border-line'}`} style={{ bottom: `${(t / top) * 100}%` }} aria-hidden="true" />)}
        <div className="absolute inset-0 flex items-end">{children}</div>
      </div>
      <span />
      <div className="mt-1.5 flex text-[0.71875rem] text-faint" aria-hidden="true">{labels}</div>
    </div>
  );
}

/** One bar standing on the baseline, rounded only at its end. */
export function Bar({ value, top, color, tip, className = '' }: { value: number; top: number; color: string; tip: string; className?: string }) {
  return (
    <span
      className={`mark block w-full rounded-t-[4px] ${className}`} data-tip={tip} tabIndex={0} role="img" aria-label={tip.replace('\n', ', ')}
      style={{ height: value > 0 ? `max(${(value / top) * 100}%, 3px)` : 0, background: color }}
    />
  );
}

/** The numbers behind a chart, for anyone who would rather read them. */
export function AsTable({ head, rows, caption }: { head: string[]; rows: ReactNode[][]; caption: string }) {
  return (
    <details className="mt-3 text-sm">
      <summary className="link inline-flex min-h-8 items-center text-[0.8125rem]">Show the numbers</summary>
      <div className="-mx-1 mt-1 overflow-x-auto">
        <table className="table">
          <caption className="sr-only">{caption}</caption>
          <thead><tr>{head.map((h, i) => <th key={h} scope="col" className={i ? 'r' : ''}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j} className="r">{c}</td> : <th key={j} scope="row" className="!font-medium !text-body">{c}</th>))}</tr>)}
          </tbody>
        </table>
      </div>
    </details>
  );
}
