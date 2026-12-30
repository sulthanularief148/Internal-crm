import {
  Activity, CalendarRange, ChartNoAxesColumn, FolderKanban, House, IndianRupee, Inbox, ListChecks, MailPlus, Newspaper, PieChart, ReceiptIndianRupee, Settings, Sprout, type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Which count to show beside it. */
  count?: 'enquiries' | 'drafts';
  /** Paths under this one that have their own item. */
  not?: string[];
  /** Other paths that belong to this item. */
  also?: string[];
}

export const NAV: NavItem[][] = [
  [{ href: '/', label: 'Today', icon: House }],
  [
    { href: '/pipeline', label: 'Pipeline', icon: Sprout },
    { href: '/enquiries', label: 'Enquiries', icon: Inbox, count: 'enquiries' },
    { href: '/weekly', label: 'Weekly numbers', icon: ChartNoAxesColumn },
    { href: '/tasks', label: 'Tasks', icon: ListChecks },
  ],
  [
    { href: '/money', label: 'Money', icon: IndianRupee, not: ['/money/receipts'] },
    { href: '/money/receipts', label: 'Receipts', icon: ReceiptIndianRupee },
    { href: '/partners', label: 'Partners', icon: PieChart },
    { href: '/projects', label: 'Projects', icon: FolderKanban },
  ],
  [
    { href: '/blog', label: 'Blog', icon: Newspaper, count: 'drafts' },
    { href: '/subscribers', label: 'Subscribers', icon: MailPlus },
  ],
  [
    { href: '/activity', label: 'History', icon: Activity },
    { href: '/settings', label: 'Settings', icon: Settings },
  ],
];

/** The bar on a phone, with the add button in the middle. */
export const DOCK: NavItem[] = [
  { href: '/', label: 'Today', icon: House },
  { href: '/pipeline', label: 'Pipeline', icon: Sprout },
  { href: '/money', label: 'Money', icon: IndianRupee, also: ['/partners'] },
];

/** The same bar for someone who only looks. Partners has the place of the add button. */
export const DOCK_TO_LOOK: NavItem[] = [
  { href: '/', label: 'Today', icon: House },
  { href: '/pipeline', label: 'Pipeline', icon: Sprout },
  { href: '/money', label: 'Money', icon: IndianRupee },
  { href: '/partners', label: 'Partners', icon: PieChart },
];

export const CALENDAR = CalendarRange;

export function isHere(path: string, item: NavItem): boolean {
  if (item.href === '/') return path === '/';
  if (item.not?.some((n) => path.startsWith(n))) return false;
  return [item.href, ...(item.also ?? [])].some((p) => path === p || path.startsWith(`${p}/`));
}
