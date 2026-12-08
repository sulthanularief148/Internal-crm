"use client";

import React from 'react';
import { X, Loader2, LayoutDashboard, Inbox, Mail, PenSquare, RefreshCw, LogOut, ExternalLink } from 'lucide-react';

export type AdminTab = 'overview' | 'leads' | 'subscribers' | 'blogs';

interface AdminSidebarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (val: boolean) => void;
  currentUser: { email?: string; username: string; role: string; name: string } | null;
  activeTab: AdminTab;
  onNavigate: (tab: AdminTab) => void;
  fetchData: () => void;
  loading: boolean;
  counts: { leads: number; subscribers: number };
}

const NAV: { tab: AdminTab; label: string; icon: React.ElementType }[] = [
  { tab: 'overview', label: 'Overview', icon: LayoutDashboard },
  { tab: 'leads', label: 'Leads & Inquiries', icon: Inbox },
  { tab: 'subscribers', label: 'Subscribers', icon: Mail },
  { tab: 'blogs', label: 'Blogs', icon: PenSquare },
];

export default function AdminSidebar({
  isSidebarOpen, setIsSidebarOpen, currentUser, activeTab,
  onNavigate, fetchData, loading, counts,
}: AdminSidebarProps) {
  const handleNav = (tab: AdminTab) => {
    onNavigate(tab);
    setIsSidebarOpen(false);
  };

  const handleSignOut = () => {
    if (window.confirm('Sign out of WebFarm Admin?')) {
      localStorage.removeItem('crm_current_user');
      localStorage.removeItem('crm_token');
      window.location.href = '/login';
    }
  };

  const badge = (tab: AdminTab) => {
    if (tab === 'leads' && counts.leads > 0) return counts.leads;
    if (tab === 'subscribers' && counts.subscribers > 0) return counts.subscribers;
    return null;
  };

  return (
    <>
      {isSidebarOpen && (
        <div className="md:hidden fixed inset-0 bg-black/60 z-40" onClick={() => setIsSidebarOpen(false)} />
      )}

      <aside className={`
        fixed md:relative top-0 left-0 z-50 h-screen w-[220px] shrink-0
        bg-[#0c0c12]/95 border-r border-[var(--border)]
        flex flex-col print:hidden
        transition-transform duration-200 ease-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="h-[56px] px-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center shadow-md shadow-violet-500/15">
              <img src="/icon.png" alt="" className="h-5 w-5 rounded brightness-200" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-white truncate tracking-tight">WebFarm</div>
              <div className="text-[10px] text-zinc-500 font-medium -mt-0.5">Admin</div>
            </div>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden p-1 text-zinc-500 hover:text-white" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5 hide-scrollbar" aria-label="Admin sections">
          <div className="px-2.5 mb-2">
            <span className="text-[10px] font-semibold text-zinc-600 uppercase tracking-widest">Menu</span>
          </div>
          {NAV.map(({ tab, label, icon: Icon }) => {
            const active = activeTab === tab;
            const b = badge(tab);
            return (
              <button
                key={tab}
                onClick={() => handleNav(tab)}
                aria-current={active ? 'page' : undefined}
                className={`
                  w-full text-left px-2.5 py-[9px] rounded-lg text-[13px] font-medium
                  transition-all duration-150 flex items-center gap-2.5 relative
                  ${active
                    ? 'bg-[var(--surface-active)] text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-200 hover:bg-[var(--surface-hover)]'}
                `}
              >
                {active && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-gradient-to-b from-violet-400 to-blue-400" />
                )}
                <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-violet-400' : ''}`} />
                <span className="flex-1 truncate">{label}</span>
                {b !== null && (
                  <span className="min-w-5 px-1.5 py-0.5 rounded-full bg-violet-500/15 text-violet-400 text-[10px] font-semibold text-center tabular-nums">
                    {b}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-[var(--border)]">
            <a
              href="https://webfarmtech.com/insights"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full px-2.5 py-2 rounded-lg text-[11px] font-medium text-zinc-600 hover:text-zinc-300 hover:bg-[var(--surface-hover)] transition-all flex items-center gap-2.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View live blog
            </a>
          </div>
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-[var(--border)] space-y-2.5">
          <div className="flex items-center gap-2.5 px-1">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500/20 to-blue-500/20 text-violet-300 flex items-center justify-center text-xs font-semibold shrink-0 ring-1 ring-violet-500/20">
              {currentUser?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-medium text-white truncate">{currentUser?.name || 'Admin'}</div>
              <div className="text-[10px] text-zinc-500 truncate">{currentUser?.email || currentUser?.role}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={fetchData}
              disabled={loading}
              className="py-[7px] rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-hover)] border border-[var(--border)] text-zinc-400 text-[11px] font-medium transition-all flex justify-center items-center gap-1 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
              Refresh
            </button>
            <button
              onClick={handleSignOut}
              className="py-[7px] rounded-lg bg-red-500/5 hover:bg-red-500/10 text-red-400/80 hover:text-red-400 text-[11px] font-medium transition-all border border-red-500/10 flex justify-center items-center gap-1"
            >
              <LogOut className="w-3 h-3" />
              Sign out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
