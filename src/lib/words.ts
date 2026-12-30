const SMALL = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

/** "no", "one", "nine", "12" */
export function count(n: number): string {
  return SMALL[n] ?? n.toLocaleString('en-IN');
}

/** "one company", "five companies", "12 companies" */
export function plural(n: number, one: string, many = `${one}s`): string {
  return `${count(n)} ${n === 1 ? one : many}`;
}

export function sentence(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "a, b and c" */
export function andList(words: string[]): string {
  return words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

export function share(part: number, whole: number): number {
  return whole > 0 ? Math.min(100, Math.max(0, (part / whole) * 100)) : 0;
}

interface Work {
  companies: number;
  tasks: number;
  enquiries?: number;
}

/** What the day asks for: "One new enquiry, 10 companies and five tasks for today. 40 more are late." */
export function dayLine(now: Work, late: Work): string | null {
  const say = (w: Work) => sentence(andList([w.enquiries && plural(w.enquiries, 'new enquiry', 'new enquiries'), w.companies && plural(w.companies, 'company', 'companies'), w.tasks && plural(w.tasks, 'task')].filter(Boolean) as string[]));
  const old = late.companies + late.tasks;
  const are = old === 1 ? 'is' : 'are';
  if ((now.enquiries ?? 0) + now.companies + now.tasks) return `${say(now)} for today.${old ? ` ${sentence(count(old))} more ${are} late.` : ''}`;
  return old ? `Nothing new for today. ${say(late)} ${are} late.` : null;
}
