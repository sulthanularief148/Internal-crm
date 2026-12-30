'use client';

import { Camera, FileSpreadsheet, FileText } from 'lucide-react';
import type { ReactNode } from 'react';
import { useMayChange } from '@/components/shell/who';
import { DrawerButton } from '@/components/ui/drawer';
import type { Proof } from '@/lib/ledger';
import { AddProof } from './add-proof';
import { openFile, type FileView } from './bus';

export type SlipFile = FileView & { role: 'bill' | 'payment' | 'other' };

/**
 * One receipt as a small piece of paper. Tapping it shows it large. A page full
 * of them loads the small pictures, and "sharp" asks for one that can be read.
 */
export function Slip({ files, at, big, sharp, className = '' }: { files: FileView[]; at: number; big?: boolean; sharp?: boolean; className?: string }) {
  const f = files[at];
  const picture = f.mime.startsWith('image/') || f.variants.includes('view') || f.variants.includes('thumb');
  return (
    <a
      href={`/files/${f.id}`} target="_blank" rel="noopener" className={`slip ${big ? 'slip-big' : ''} ${className}`} title={f.title} aria-label={`Open ${f.title}`}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        openFile(files, at);
      }}
    >
      {picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/files/${f.id}?v=${sharp ? 'view' : 'thumb'}`} alt="" loading="lazy" decoding="async" style={f.wide ? { objectPosition: 'left top' } : undefined} />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-[#6c6484]">{f.mime === 'application/pdf' ? <FileText className={big ? 'h-10 w-10' : 'h-5 w-5'} strokeWidth={1.5} /> : <FileSpreadsheet className={big ? 'h-10 w-10' : 'h-5 w-5'} strokeWidth={1.5} />}</span>
      )}
    </a>
  );
}

/**
 * A dashed empty place where a receipt belongs. Tapping it takes the photo.
 * Someone who only looks sees the same place, with "missing" written in a big one.
 */
export function EmptySlip({ entry, what, role, big, missing, children }: { entry: string; what: string; role: 'bill' | 'payment'; big?: boolean; missing?: string; children?: ReactNode }) {
  const label = role === 'bill' ? 'Add the bill' : 'Add the payment proof';
  const look = `slip slip-empty ${big ? 'slip-big flex-col gap-2' : ''}`;
  if (!useMayChange()) return <span className={look}>{big && <span className="px-3 text-center text-sm">{missing}</span>}</span>;
  return (
    <DrawerButton label={children ?? <Camera className="h-4 w-4" />} title={label} ariaLabel={`${label} for ${what}`} className={look}>
      {(close) => <AddProof entry={entry} what={what} role={role} onDone={close} />}
    </DrawerButton>
  );
}

/** The bill and the payment proof side by side, with a gap for what is missing. */
export function SlipPair({ entry, what, files, bill, pay }: { entry: string; what: string; files: SlipFile[]; bill: Proof; pay: Proof }) {
  const bills = files.findIndex((f) => f.role === 'bill');
  const pays = files.findIndex((f) => f.role === 'payment');
  const other = files.findIndex((f) => f.role === 'other');
  const shown = [bills, pays].filter((i) => i >= 0);
  if (!shown.length && other >= 0) shown.push(other);
  const waits = (p: Proof) => p === 'no' || p === 'part';
  const gap = waits(bill) && bills < 0 ? 'bill' : waits(pay) && pays < 0 ? 'payment' : null;
  return (
    <span className="slip-pair">
      {shown.map((i) => <Slip key={files[i].id} files={files} at={i} />)}
      {gap && <EmptySlip entry={entry} what={what} role={gap} />}
      {!shown.length && !gap && <span className="slip slip-none" aria-hidden="true" />}
    </span>
  );
}
