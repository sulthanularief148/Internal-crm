/** Lets any button on any page open the shared "add" drawer or the search. */

export type AddKind = 'menu' | 'bill' | 'money' | 'touch' | 'lead' | 'task' | 'project' | 'files';

export interface AddRequest {
  kind: AddKind;
  /** Values to start the form with, for example the company to log against. */
  preset?: Record<string, string | null | undefined>;
}

const NAME = 'wf-add';
const SEARCH = 'wf-search';

export function openAdd(req: AddRequest): void {
  window.dispatchEvent(new CustomEvent(NAME, { detail: req }));
}

export function onAdd(fn: (req: AddRequest) => void): () => void {
  const h = (e: Event) => fn((e as CustomEvent<AddRequest>).detail);
  window.addEventListener(NAME, h);
  return () => window.removeEventListener(NAME, h);
}

export function openSearch(): void {
  window.dispatchEvent(new Event(SEARCH));
}

export function onSearch(fn: () => void): () => void {
  window.addEventListener(SEARCH, fn);
  return () => window.removeEventListener(SEARCH, fn);
}
