import type { Metadata } from 'next';
import { NotKept, ShareInbox } from '@/components/files/share-inbox';
import { Page } from '@/components/shell/page';
import { dayLabel, todayIn } from '@/lib/dates';
import { rupees } from '@/lib/money';
import { can } from '@/server/actor';
import { listEntries } from '@/server/money';
import { withUser } from '@/server/session';

export const metadata: Metadata = { title: 'Shared photo' };

const open = (v: string) => v === 'no' || v === 'part';

/** Where a photo lands when it is shared to WebFarm from another app. */
export default async function SharePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [user, [missing, params]] = await withUser(() => Promise.all([listEntries({ proof: 'needed', limit: 200 }), searchParams]));
  if (!can(user, 'change')) return <Page before="Shared from your phone" title="Only the owner can add receipts."><NotKept /></Page>;
  const today = todayIn();
  return (
    <Page before="Shared from your phone" title="Where does this photo belong?">
      <ShareInbox
        again={!!params.again}
        entries={missing.rows.map((e) => ({ id: e.id, what: e.what, amount: rupees(e.amount), date: e.on_date ? dayLabel(e.on_date, today) : 'Date not known', wants: open(e.bill_proof) && !open(e.pay_proof) ? 'bill' : 'payment' }))}
      />
    </Page>
  );
}
