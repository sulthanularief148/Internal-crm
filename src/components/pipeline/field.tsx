import Link from 'next/link';
import { dueLabel } from '@/lib/dates';
import { STAGES, type Stage } from '@/lib/sales';
import { STAGE_COLOR, STAGE_MEANS } from './stage';

export interface FieldMark {
  id: string;
  company: string;
  stage: Stage;
  next_date: string | null;
}

/**
 * Every company as one leaning stroke, planted by stage. An orange dot means
 * its next step is late. Choosing a plot shows only those companies.
 * On a phone, `line` puts all plots in one line to swipe through, and `small`
 * draws them small and leaves out the empty ones.
 */
export function Field({ marks, today, picked, href, grow, line, small, closed = true }: { marks: FieldMark[]; today: string; picked?: string; href: (stage: Stage) => string; grow?: boolean; line?: boolean; small?: boolean; closed?: boolean }) {
  let i = 0;
  const plots = STAGES.filter((s) => closed || s !== 'Lost')
    .map((stage) => ({ stage, list: marks.filter((m) => m.stage === stage) }))
    .filter((p) => p.list.length > 0 || p.stage !== 'Lost');
  return (
    <nav aria-label="Companies by stage" className={`field ${grow ? 'field-grow' : ''} ${line ? 'field-line' : ''} ${small ? 'field-small' : ''}`} data-picked={picked || undefined}>
      {plots.map(({ stage, list }) => {
        const late = list.filter((m) => m.next_date && m.next_date < today).length;
        return (
          <Link
            key={stage} href={href(stage)} scroll={false} className="plot" data-empty={list.length ? undefined : ''} aria-current={picked === stage ? 'true' : undefined}
            aria-label={`${stage}: ${list.length}${late ? `, ${late} late` : ''}`}
          >
            <span className="strokes" style={{ color: STAGE_COLOR[stage], '--row': list.length > 24 ? Math.ceil(list.length / 3) : undefined } as React.CSSProperties} aria-hidden="true">
              {list.map((m) => {
                const isLate = !!m.next_date && m.next_date < today && stage !== 'Won' && stage !== 'Lost';
                return (
                  <span
                    key={m.id} className={`stroke ${isLate ? 'stroke-late' : ''}`} style={{ '--i': i++ } as React.CSSProperties}
                    data-tip={`${m.company}${m.next_date && stage !== 'Won' && stage !== 'Lost' ? `\n${dueLabel(m.next_date, today).text}` : ''}`}
                  />
                );
              })}
              {!list.length && <span className="stroke opacity-25" style={{ color: 'light-dark(#8f83b0, #6a5c8c)' }} />}
            </span>
            <span className="plot-name" data-tip={STAGE_MEANS[stage]}><b>{list.length}</b> {stage}</span>
          </Link>
        );
      })}
    </nav>
  );
}
