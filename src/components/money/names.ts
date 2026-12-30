import type { Partner } from '@/server/partners';

/** "bank" or "partner:<id>" in words. */
export function partyName(account: string | null | undefined, partners: Pick<Partner, 'id' | 'name'>[]): string {
  if (!account) return '';
  if (account === 'bank') return 'the WebFarm bank account';
  const id = account.replace(/^(partner|capital):/, '');
  return partners.find((p) => p.id === id)?.name ?? id;
}
