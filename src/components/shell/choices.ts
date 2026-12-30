'use client';

import { useEffect, useState } from 'react';
import type { ContactRule } from '@/lib/sales';

/** Names the forms offer: partners, projects, categories, companies and so on. */
export interface Choices {
  me: { id: string; name: string; role: 'owner' | 'partner'; partner_id: string | null };
  partners: { id: string; name: string; share_bp: number }[];
  projects: { id: string; name: string }[];
  categories: string[];
  suppliers: string[];
  segments: string[];
  owners: string[];
  agents: string[];
  people: string[];
  leads: { id: string; company: string; city: string | null; stage: string; contact_rule: ContactRule }[];
}

let saved: { at: number; data: Promise<Choices> } | null = null;

function load(): Promise<Choices> {
  if (saved && Date.now() - saved.at < 30_000) return saved.data;
  const data = fetch('/api/choices', { headers: { accept: 'application/json' } }).then((r) => {
    if (r.status === 401) {
      // A full load, so nothing of the old login stays in the page.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign('/login');
      throw new Error('signed out');
    }
    if (!r.ok) throw new Error('choices');
    return r.json() as Promise<Choices>;
  });
  saved = { at: Date.now(), data };
  data.catch(() => (saved = null));
  return data;
}

export function forgetChoices(): void {
  saved = null;
}

export function useChoices(when = true): { choices: Choices | null; failed: boolean; retry: () => void } {
  const [choices, setChoices] = useState<Choices | null>(null);
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!when) return;
    let live = true;
    load().then(
      (c) => live && (setChoices(c), setFailed(false)),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [when, turn]);
  return { choices, failed, retry: () => setTurn((t) => t + 1) };
}
