'use client';

import { ChevronLeft, ChevronRight, Download, ExternalLink, FileText, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { onFile, type FileView } from './bus';

/** Shows a receipt large, over whatever page it was opened from. */
export function Viewer() {
  const [req, setReq] = useState<{ files: FileView[]; at: number } | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const start = useRef<number | null>(null);
  useEffect(() => onFile(setReq), []);
  useEffect(() => {
    const d = ref.current;
    if (req && d && !d.open) d.showModal();
  }, [req]);

  const file = req?.files[req.at];
  const many = (req?.files.length ?? 0) > 1;
  const go = (n: number) => setReq((r) => r && { ...r, at: (r.at + n + r.files.length) % r.files.length });
  const picture = file && (file.mime.startsWith('image/') || file.variants.includes('view'));
  return (
    <dialog
      ref={ref} className="viewer on-frame" aria-label={file?.title ?? 'File'} onClose={() => setReq(null)}
      onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}
      onKeyDown={(e) => { if (many && e.key === 'ArrowRight') go(1); if (many && e.key === 'ArrowLeft') go(-1); }}
      onTouchStart={(e) => (start.current = e.touches.length === 1 ? e.touches[0].clientX : null)}
      onTouchEnd={(e) => {
        const moved = start.current === null ? 0 : e.changedTouches[0].clientX - start.current;
        if (many && Math.abs(moved) > 70 && (window.visualViewport?.scale ?? 1) < 1.05) go(moved < 0 ? 1 : -1);
      }}
    >
      {file && (
        <>
          <header className="flex items-center gap-1.5 px-3 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))]">
            <div className="min-w-0 flex-1 px-1">
              <p className="truncate font-semibold text-white">{file.title}</p>
              {(many || file.is_copy === 1 || file.detail) && <p className="truncate text-[0.8125rem] text-on-frame-2">{[many && `${req.at + 1} of ${req.files.length}`, file.is_copy === 1 && 'typed copy, not the original', file.detail].filter(Boolean).join(', ')}</p>}
            </div>
            {file.source_url && <a className="btn btn-icon" href={file.source_url} target="_blank" rel="noopener" aria-label="Open where this came from" title="Open where this came from"><ExternalLink /></a>}
            <a className="btn btn-icon" href={`/files/${file.id}?save=1`} download aria-label="Download" title="Download"><Download /></a>
            <button type="button" className="btn btn-icon" onClick={() => ref.current?.close()} aria-label="Close"><X /></button>
          </header>
          <div className="flex min-h-0 flex-1 items-center justify-center px-3 pb-[calc(1rem+env(safe-area-inset-bottom))]" onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}>
            {many && <button type="button" className="btn btn-icon mr-3 max-sm:hidden" onClick={() => go(-1)} aria-label="Previous file"><ChevronLeft /></button>}
            {picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={file.id} src={`/files/${file.id}${file.mime.startsWith('image/') ? '' : '?v=view'}`} alt={file.title} className="max-h-full min-w-0 max-w-full rounded-md bg-white object-contain" />
            ) : (
              <div className="rounded-[20px] bg-frame-2 px-8 py-10 text-center">
                <FileText className="mx-auto h-10 w-10 text-on-frame-2" strokeWidth={1.5} />
                <p className="mt-3 max-w-xs text-on-frame-2">{file.mime === 'application/pdf' ? 'This is a PDF.' : 'This file opens in its own app.'}</p>
                <a className="btn btn-main mt-5" href={`/files/${file.id}`} target="_blank" rel="noopener">Open it</a>
              </div>
            )}
            {many && <button type="button" className="btn btn-icon ml-3 max-sm:hidden" onClick={() => go(1)} aria-label="Next file"><ChevronRight /></button>}
          </div>
          {picture && file.mime === 'application/pdf' && <a className="btn mx-auto mb-4" href={`/files/${file.id}`} target="_blank" rel="noopener">Open the full PDF</a>}
        </>
      )}
    </dialog>
  );
}
