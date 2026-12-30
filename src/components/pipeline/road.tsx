import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { Stage, StageCount } from '@/lib/sales';
import { plural } from '@/lib/words';
import { STAGE_COLOR, STAGE_INK, STAGE_MEANS } from './stage';

/**
 * The road from first contact to client: one leaning block for each stage,
 * with the companies on it and how many of them wait for a step. Choosing a
 * stage opens its companies. As a `filter` it stays where it is, shows which
 * stage is picked and has the lost companies too. A phone leaves out the
 * stages without a company.
 */
export function Road({ stages, href, filter, picked }: { stages: StageCount[]; href: (stage: Stage) => string; filter?: boolean; picked?: string }) {
  const shown = stages.filter((s) => s.stage !== 'Lost' || (filter && (s.total > 0 || picked === 'Lost')));
  const many = shown.filter((s) => s.total > 0).length > 4;
  return (
    <nav aria-label="Companies by stage" className={filter ? 'road' : 'road road-opens'} data-many={many ? '' : undefined} data-picked={shown.some((s) => s.stage === picked) ? '' : undefined}>
      {shown.map(({ stage, total, late, today }, i) => (
        <Link
          key={stage} href={href(stage)} scroll={!filter} className="road-stage" data-empty={total ? undefined : ''} aria-current={picked === stage ? 'true' : undefined}
          aria-label={[`${stage}: ${plural(total, 'company', 'companies')}`, late && `${late} late`, today && `${today} for today`].filter(Boolean).join(', ')}
          data-tip={STAGE_MEANS[stage]} style={{ '--stage': STAGE_COLOR[stage], '--ink': STAGE_INK[stage], '--i': i } as CSSProperties}
        >
          <span className="road-block"><b>{total}</b></span>
          <span className="road-words">
            <span className="road-name">{stage}</span>
            {late > 0 && <span className="due-late">{late} late</span>}
            {today > 0 && <span className="due-today">{today} today</span>}
          </span>
        </Link>
      ))}
    </nav>
  );
}
