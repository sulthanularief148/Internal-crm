'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Menu, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { signOut } from '@/app/actions';
import { Mark } from '@/components/mark';
import { Drawer } from '@/components/ui/drawer';
import { openAdd, openSearch } from './bus';
import { DOCK, isHere, NAV, type NavItem } from './nav';

export type Counts = Partial<Record<NonNullable<NavItem['count']>, number>>;

function Item({ item, path, count, onClick }: { item: NavItem; path: string; count?: number; onClick?: () => void }) {
  const Icon = item.icon;
  return (
    <Link href={item.href} className="nav-item" aria-current={isHere(path, item) ? 'page' : undefined} onClick={onClick}>
      <Icon className="h-[18px] w-[18px] flex-none" strokeWidth={1.9} />
      {item.label}
      {count ? <span className="count">{count}<span className="sr-only"> new</span></span> : null}
    </Link>
  );
}

export function Rail({ counts, name }: { counts: Counts; name: string }) {
  const path = usePathname();
  return (
    <nav className="rail on-ink" aria-label="Main">
      <Link href="/" className="flex items-center gap-2.5 px-6 pb-5 pt-6 font-head text-[1.0625rem] font-semibold tracking-[-0.01em] text-white">
        <Mark size={30} className="text-[#a66bff]" />
        WebFarm
      </Link>
      <div className="px-3">
        <button type="button" onClick={() => openAdd({ kind: 'menu' })} className="btn btn-main w-full">
          <Plus /> Add
        </button>
        <button type="button" onClick={openSearch} className="nav-item mt-2 w-full">
          <Search className="h-[18px] w-[18px]" strokeWidth={1.9} /> Search
          <kbd className="ml-auto rounded-md border border-ink-line px-1.5 font-sans text-[0.6875rem] text-on-ink-2">/</kbd>
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-4 px-3 py-4">
        {NAV.map((group, i) => (
          <div key={i} className="flex flex-col gap-0.5">
            {group.map((item) => <Item key={item.href} item={item} path={path} count={item.count && counts[item.count]} />)}
          </div>
        ))}
      </div>
      <form action={signOut} className="flex items-center gap-2 border-t border-ink-line px-6 py-4 text-sm">
        <span className="min-w-0 flex-1 truncate text-white">{name}</span>
        <button type="submit" className="btn btn-icon btn-sm" aria-label="Sign out" title="Sign out"><LogOut /></button>
      </form>
    </nav>
  );
}

/** The bar at the foot of a phone, where a thumb can reach it. */
export function Dock({ counts, name }: { counts: Counts; name: string }) {
  const path = usePathname();
  const [more, setMore] = useState(false);
  const waiting = (counts.enquiries ?? 0) + (counts.drafts ?? 0);
  const item = (i: NavItem) => {
    const Icon = i.icon;
    return (
      <Link key={i.href} href={i.href} className="dock-item" aria-current={isHere(path, i) ? 'page' : undefined}>
        <Icon className="h-[22px] w-[22px]" strokeWidth={1.9} />
        {i.label}
      </Link>
    );
  };
  const elsewhere = path !== '/' && !DOCK.some((d) => d.href !== '/' && isHere(path, d));
  return (
    <nav className="dock on-ink" aria-label="Main">
      {item(DOCK[0])}
      {item(DOCK[1])}
      <button type="button" onClick={() => openAdd({ kind: 'menu' })} className="dock-item" aria-label="Add">
        <span className="flex h-11 w-14 items-center justify-center rounded-full bg-[#8800fa] text-white"><Plus className="h-6 w-6" strokeWidth={2.2} /></span>
      </button>
      {item(DOCK[2])}
      <button type="button" onClick={() => setMore(true)} className="dock-item relative" aria-current={elsewhere ? 'page' : undefined}>
        <Menu className="h-[22px] w-[22px]" strokeWidth={1.9} />
        More
        {waiting > 0 && <span className="count absolute right-3 top-0 !min-w-[18px] !px-1 !text-[0.6875rem]">{waiting}</span>}
      </button>
      <Drawer open={more} onClose={() => setMore(false)} title="All pages">
        <div className="-mx-2 grid grid-cols-2 gap-1">
          {NAV.flat().map((i) => {
            const Icon = i.icon;
            const n = i.count && counts[i.count];
            return (
              <Link
                key={i.href} href={i.href} onClick={() => setMore(false)} aria-current={isHere(path, i) ? 'page' : undefined}
                className="flex min-h-12 items-center gap-3 rounded-xl px-3 font-medium text-text hover:bg-soft aria-[current=page]:bg-violet-soft aria-[current=page]:text-violet-text"
              >
                <Icon className="h-5 w-5 flex-none" strokeWidth={1.9} />
                <span className="truncate">{i.label}</span>
                {n ? <span className="count">{n}</span> : null}
              </Link>
            );
          })}
        </div>
        <form action={signOut} className="mt-4 flex items-center justify-between border-t border-line pt-4">
          <span>Signed in as <b>{name}</b></span>
          <button type="submit" className="btn btn-sm"><LogOut /> Sign out</button>
        </form>
      </Drawer>
    </nav>
  );
}

export function TopBar() {
  return (
    <div className="on-ink flex items-center justify-between bg-ink px-4 pt-[calc(0.625rem+env(safe-area-inset-top))] lg:hidden">
      <Link href="/" className="flex items-center gap-2 font-head font-semibold text-white">
        <Mark size={26} className="text-[#a66bff]" />
        WebFarm
      </Link>
      <button type="button" className="btn btn-icon !bg-transparent" onClick={openSearch} aria-label="Search"><Search /></button>
    </div>
  );
}
