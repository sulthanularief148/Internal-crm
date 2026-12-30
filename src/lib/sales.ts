export const STAGES = ['New', 'Warm', 'Contacted', 'Replied', 'Call booked', 'Proposal sent', 'Won', 'Lost'] as const;
export type Stage = (typeof STAGES)[number];
export const OPEN_STAGES = STAGES.slice(0, 6) as readonly Stage[];

export function isOpenStage(stage: string): boolean {
  return (OPEN_STAGES as readonly string[]).includes(stage);
}

/** How many companies stand at a stage, and how many of the open ones wait for a step. */
export interface StageCount {
  stage: Stage;
  total: number;
  late: number;
  today: number;
}

/** What can be logged against a company. */
export const TOUCH_KINDS = ['call', 'whatsapp', 'email', 'meeting', 'note'] as const;
export type TouchKind = (typeof TOUCH_KINDS)[number];

export const TOUCH_LABEL: Record<TouchKind, string> = {
  call: 'Call',
  whatsapp: 'WhatsApp',
  email: 'Email',
  meeting: 'Meeting',
  note: 'Note',
};

export const TOUCH_RESULTS = ['no_answer', 'sent', 'talked', 'replied', 'not_interested'] as const;
export type TouchResult = (typeof TOUCH_RESULTS)[number];

export const RESULT_LABEL: Record<TouchResult, string> = {
  no_answer: 'No answer',
  sent: 'Message sent',
  talked: 'Talked',
  replied: 'They replied',
  not_interested: 'Not interested',
};

/** Whether a company may be contacted, so a rule is never forgotten. */
export const CONTACT_RULES = ['ok', 'no_chase', 'no_mail', 'stop'] as const;
export type ContactRule = (typeof CONTACT_RULES)[number];

export const RULE_LABEL: Record<ContactRule, string> = {
  ok: 'Fine to contact',
  no_chase: 'No more follow-ups',
  no_mail: 'Never email',
  stop: 'Do not contact',
};

export const TASK_STATUSES = ['todo', 'doing', 'waiting', 'done', 'dropped'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'To do',
  doing: 'Doing',
  waiting: 'Waiting',
  done: 'Done',
  dropped: 'Closed',
};

export const PROJECT_STATUSES = ['planned', 'active', 'delivered', 'closed'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  planned: 'Planned',
  active: 'In progress',
  delivered: 'Delivered',
  closed: 'Closed',
};

export interface PhoneLink {
  label: string;
  tel: string;
  wa: string | null;
}

function toE164(digits: string, plus: boolean): string | null {
  if (plus) return digits;
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  if (digits.length === 13 && digits.startsWith('091')) return digits.slice(1);
  return null;
}

/** Mobile numbers can be on WhatsApp; landlines cannot. */
function isMobile(e164: string): boolean {
  if (e164.startsWith('91')) return /^91[6-9]\d{9}$/.test(e164);
  if (e164.startsWith('966')) return /^9665\d{8}$/.test(e164);
  if (e164.startsWith('971')) return /^9715\d{8}$/.test(e164);
  if (e164.startsWith('65')) return /^65[89]\d{7}$/.test(e164);
  return e164.length >= 10;
}

/** Turns "98765 43210 / 044-22223333" into links that call or open WhatsApp. */
export function phoneLinks(text: string | null | undefined): PhoneLink[] {
  if (!text) return [];
  const out: PhoneLink[] = [];
  const seen = new Set<string>();
  for (const m of text.matchAll(/\+?\(?\d[\d\s().-]{5,}\d/g)) {
    const label = m[0].trim();
    const digits = label.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) continue;
    const full = toE164(digits, label.startsWith('+'));
    const key = full ?? digits;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ label, tel: full ? `tel:+${full}` : `tel:${digits}`, wa: full && isMobile(full) ? `https://wa.me/${full}` : null });
  }
  return out;
}

/** The first thing in the text that is safely a web address. */
export function webLink(text: string | null | undefined): string | null {
  const m = text?.match(/(?:https?:\/\/)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?:[/?#][^\s,)]*)?/i);
  if (!m) return null;
  // Part of something like "javascript:foo.bar" is not an address.
  if (m.index && /[:@]$/.test(text!.slice(0, m.index))) return null;
  return /^https?:/i.test(m[0]) ? m[0] : `https://${m[0]}`;
}

export interface WeekCounts {
  touches: number;
  conversations: number;
  meetings: number;
  proposals: number;
  wins: number;
}

export function countWeek(rows: { kind: string; result: string | null; n: number }[]): WeekCounts {
  const c: WeekCounts = { touches: 0, conversations: 0, meetings: 0, proposals: 0, wins: 0 };
  for (const { kind, result, n } of rows) {
    if (kind === 'call' || kind === 'whatsapp' || kind === 'email' || kind === 'meeting') {
      c.touches += n;
      if (result === 'talked' || result === 'replied' || result === 'not_interested') c.conversations += n;
      if (kind === 'meeting') c.meetings += n;
    } else if (kind === 'stage') {
      if (result === 'Proposal sent') c.proposals += n;
      if (result === 'Won') c.wins += n;
    }
  }
  return c;
}
