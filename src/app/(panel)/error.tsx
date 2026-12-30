'use client';

import Link from 'next/link';
import { RotateCw } from 'lucide-react';
import { useEffect } from 'react';
import { Page } from '@/components/shell/page';

/** Shown in place of a page that failed. The menu around it keeps working. */
export default function PanelError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <Page title="This page did not load.">
      <p className="max-w-[60ch]">Nothing you saved is lost. This is mostly a short break in the connection to the database, so try once more.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" className="btn btn-main" onClick={() => retry()}><RotateCw /> Try again</button>
        <Link href="/" className="btn">Open Today</Link>
      </div>
      {error.digest && <p className="hint mt-8">If it keeps happening, tell Claude this number: {error.digest}</p>}
    </Page>
  );
}
