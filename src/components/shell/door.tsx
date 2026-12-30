import type { ReactNode } from 'react';
import { Mark } from '@/components/mark';

/** The page before the panel: signing in, or choosing a password. */
export function Door({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="on-frame flex min-h-dvh flex-col bg-frame sm:items-center sm:justify-center sm:p-6">
      <div className="flex flex-1 items-end px-5 pb-8 pt-16 sm:w-full sm:max-w-[26rem] sm:flex-none sm:px-0 sm:pt-0">
        <div>
          <Mark size={64} className="text-frame-violet" />
          <h1 className="statement mt-6">{title}</h1>
        </div>
      </div>
      <main className="off-frame rounded-t-[20px] bg-page px-5 pb-12 pt-7 text-body sm:w-full sm:max-w-[26rem] sm:rounded-[20px] sm:p-7">{children}</main>
    </div>
  );
}
