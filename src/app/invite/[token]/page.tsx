import type { Metadata } from 'next';
import Link from 'next/link';
import { Door } from '@/components/shell/door';
import { InviteForm } from '@/components/shell/door-forms';
import { inviteInfo } from '@/server/users';

export const metadata: Metadata = { title: 'Welcome', referrer: 'no-referrer' };
export const dynamic = 'force-dynamic';

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const who = await inviteInfo(token);
  if (!who) {
    return (
      <Door title="This link has been used or is too old.">
        <p>Links work once and for 7 days. Ask the owner to send you a new one.</p>
        <Link href="/login" className="btn btn-main mt-6 w-full">Go to sign in</Link>
      </Door>
    );
  }
  return (
    <Door title={`Welcome, ${who.name}. Choose your password.`}>
      <InviteForm token={token} email={who.email} />
    </Door>
  );
}
