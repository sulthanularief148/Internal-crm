import Link from 'next/link';
import { Page } from '@/components/shell/page';

export default function PanelNotFound() {
  return (
    <Page title="That is not in the panel.">
      <p className="max-w-[60ch]">It may have been removed, or the link was cut short. History shows what was removed and by whom.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/" className="btn btn-main">Open Today</Link>
        <Link href="/activity" className="btn">Open History</Link>
      </div>
    </Page>
  );
}
