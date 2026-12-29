/** What the viewer needs to show a file. */
export interface FileView {
  id: string;
  title: string;
  mime: string;
  /** Which sizes are stored: full, view and thumb. */
  variants: string;
  detail?: string | null;
  source_url?: string | null;
  is_copy?: number;
}

const NAME = 'wf-file';

export function openFile(files: FileView[], at: number): void {
  window.dispatchEvent(new CustomEvent(NAME, { detail: { files, at } }));
}

export function onFile(fn: (req: { files: FileView[]; at: number }) => void): () => void {
  const h = (e: Event) => fn((e as CustomEvent<{ files: FileView[]; at: number }>).detail);
  window.addEventListener(NAME, h);
  return () => window.removeEventListener(NAME, h);
}
