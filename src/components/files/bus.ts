import type { FileInfo } from '@/server/files';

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
  /** Wider than it is tall, so a small picture of it starts at the left. */
  wide?: boolean;
}

/** The part of a file's details that a page sends to the browser. */
export const fileView = (f: FileInfo): FileView => ({
  id: f.id, title: f.title, mime: f.mime, variants: f.variants, detail: f.detail, source_url: f.source_url, is_copy: f.is_copy, wide: (f.width ?? 0) > (f.height ?? 0),
});

const NAME = 'wf-file';

export function openFile(files: FileView[], at: number): void {
  window.dispatchEvent(new CustomEvent(NAME, { detail: { files, at } }));
}

export function onFile(fn: (req: { files: FileView[]; at: number }) => void): () => void {
  const h = (e: Event) => fn((e as CustomEvent<{ files: FileView[]; at: number }>).detail);
  window.addEventListener(NAME, h);
  return () => window.removeEventListener(NAME, h);
}
