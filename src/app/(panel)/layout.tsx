import type { ReactNode } from 'react';
import { Viewer } from '@/components/files/viewer';
import { FreshOnReturn } from '@/components/shell/fresh';
import { PhoneApp } from '@/components/shell/phone-app';
import { QuickAdd } from '@/components/shell/quick-add';
import { Search } from '@/components/shell/search';
import { Dock, Rail, TopBar } from '@/components/shell/shell';
import { Who } from '@/components/shell/who';
import { Tips } from '@/components/ui/tips';
import { Toaster } from '@/components/ui/toast';
import { can } from '@/server/actor';
import { waiting } from '@/server/today';
import { withUser } from '@/server/session';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const [user, left] = await withUser(waiting);
  const counts = { enquiries: left.enquiries, drafts: left.drafts };
  return (
    <Who mayChange={can(user, 'change')}>
      <a href="#main" className="sr-only z-50 rounded-full bg-white px-4 py-2 font-semibold text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to the page</a>
      <Rail counts={counts} name={user.name} />
      <div className="frame">
        <TopBar />
        {children}
      </div>
      <Dock counts={counts} name={user.name} />
      <QuickAdd />
      <Search />
      <Viewer />
      <Toaster />
      <Tips />
      <PhoneApp />
      <FreshOnReturn />
    </Who>
  );
}
