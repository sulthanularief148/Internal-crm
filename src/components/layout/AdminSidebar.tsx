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
  isSidebarOpen,
  setIsSidebarOpen,
  currentUser,
  activeTab,
  onNavigate,
  fetchData,
  loading,
  counts,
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
    if (tab === 'leads' && counts.leads > 0) return { value: counts.leads, title: 'New leads' };
    if (tab === 'subscribers' && counts.subscribers > 0) return { value: counts.subscribers, title: 'Subscribers' };
    return null;
  };

  return (
    <>
      {isSidebarOpen && (
        <div className="md:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
      )}

      <aside
        className={`fixed md:relative top-0 left-0 h-[calc(100vh-2rem)] w-64 bg-white/5 backdrop-blur-3xl border border-white/10 rounded-3xl m-4 flex flex-col shadow-[0_0_40px_rgba(0,0,0,0.3)] shrink-0 print:hidden z-50 transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div className="p-6 border-b border-white/10 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img src="/icon.png" alt="" className="h-9 w-9 rounded-xl" />
            <div className="leading-tight">
              <div className="text-sm font-black text-white">WebFarm Technovate</div>
              <div className="text-[10px] font-semibold uppercase tracking-widest text-purple-300">Admin</div>
            </div>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden p-1 text-gray-400 hover:text-white bg-white/5 rounded" aria-label="Close menu">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1 hide-scrollbar" aria-label="Admin sections">
          {NAV.map(({ tab, label, icon: Icon }) => {
            const active = activeTab === tab;
            const b = badge(tab);
            return (
              <button
                key={tab}
                onClick={() => handleNav(tab)}
                aria-current={active ? 'page' : undefined}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-3 ${active ? 'bg-purple-600/25 text-white shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-purple-300' : ''}`} />
                <span className="flex-1">{label}</span>
                {b && (
                  <span title={b.title} className="min-w-6 px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-200 text-[10px] font-bold text-center">
                    {b.value}
                  </span>
                )}
              </button>
            );
          })}

          <a
            href="https://webfarmtech.com/insights"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-gray-500 hover:text-white hover:bg-white/5 transition flex items-center gap-3"
          >
            <ExternalLink className="w-4 h-4" />
            View live blog
          </a>
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center gap-3 px-1">
            <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-sm font-bold">
              {currentUser?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">{currentUser?.name || 'Admin'}</div>
              <div className="text-[10px] text-gray-400 truncate">{currentUser?.email || currentUser?.role}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={fetchData} disabled={loading} className="py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold transition flex justify-center items-center gap-1.5 disabled:opacity-50">
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              Refresh
            </button>
            <button onClick={handleSignOut} className="py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 text-xs font-semibold transition border border-red-500/20 flex justify-center items-center gap-1.5">
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
