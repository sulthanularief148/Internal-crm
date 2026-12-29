'use client';

import { MessageCircle, NotebookPen, Phone } from 'lucide-react';
import { openAdd } from '@/components/shell/bus';
import { phoneLinks, type TouchKind } from '@/lib/sales';

export interface LeadBrief {
  id: string;
  company: string;
  phone: string | null;
  stage: string;
  contact_rule: string;
  rule_note?: string | null;
}

const log = (lead: LeadBrief, kind: TouchKind) =>
  openAdd({ kind: 'touch', preset: { id: lead.id, company: lead.company, stage: lead.stage, contact_rule: lead.contact_rule, rule_note: lead.rule_note, kind } });

/**
 * Call, WhatsApp or log. Calling opens the phone's dialler and leaves the log
 * ready behind it, so it is there to fill in when the call is over.
 */
export function LeadActions({ lead, small, words }: { lead: LeadBrief; small?: boolean; words?: boolean }) {
  const phones = phoneLinks(lead.phone);
  const call = phones[0];
  const wa = phones.find((p) => p.wa)?.wa;
  const stop = lead.contact_rule === 'stop';
  const size = `btn ${small ? 'btn-sm' : ''} ${words ? '' : 'btn-icon'}`;
  const later = (kind: TouchKind) => () => setTimeout(() => log(lead, kind), 600);
  return (
    <div className="flex gap-1.5">
      {call && !stop && (
        <a href={call.tel} className={size} onClick={later('call')} aria-label={`Call ${lead.company}`} title={call.label}>
          <Phone />{words && 'Call'}
        </a>
      )}
      {wa && !stop && (
        <a href={wa} target="_blank" rel="noopener" className={size} onClick={later('whatsapp')} aria-label={`WhatsApp ${lead.company}`} title="Open WhatsApp">
          <MessageCircle />{words && 'WhatsApp'}
        </a>
      )}
      <button type="button" className={size} onClick={() => log(lead, 'call')} aria-label={`Log what happened with ${lead.company}`} title="Log what happened">
        <NotebookPen />{words && 'Log'}
      </button>
    </div>
  );
}

export function LogButton({ lead, kind, children, className = 'btn' }: { lead: LeadBrief; kind: TouchKind; children: React.ReactNode; className?: string }) {
  return <button type="button" className={className} onClick={() => log(lead, kind)}>{children}</button>;
}
