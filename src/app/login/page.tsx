import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Door } from '@/components/shell/door';
import { SignInForm } from '@/components/shell/door-forms';
import { insidePath } from '@/lib/address';
import { currentUser } from '@/server/session';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  // If the database is away the form still opens, and explains itself on trying.
  const user = await currentUser().catch(() => null);
  if (user) redirect(insidePath(next));
  return (
    <Door title="Sign in to run WebFarm.">
      <SignInForm next={next} />
      <p className="hint mt-6">No password yet, or forgot it? Ask the owner for a new link.</p>
    </Door>
  );
}
