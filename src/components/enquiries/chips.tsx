const TONE: Record<string, string> = { New: 'chip-violet', Contacted: '', Qualified: 'chip-violet', 'Proposal Sent': 'chip-warn', Negotiation: 'chip-warn', Won: 'chip-good', Lost: '' };

/** Statuses are stored with capitals; people read them as normal words. */
export const statusWords = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

export function StatusChip({ status }: { status: string }) {
  return <span className={`chip ${TONE[status] ?? ''}`}>{statusWords(status)}</span>;
}

export function PriorityChip({ priority }: { priority: string }) {
  if (priority !== 'High' && priority !== 'Urgent') return null;
  return <span className={`chip ${priority === 'Urgent' ? 'chip-bad' : 'chip-warn'}`}>{priority}</span>;
}
