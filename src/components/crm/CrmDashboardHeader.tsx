"use client";

import { Activity, Loader2, LogOut } from 'lucide-react';

interface CrmDashboardHeaderProps {
  currentUser: { username: string; role: string; name: string } | null;
  loading: boolean;
  fetchData: () => Promise<void>;
  onSignOut: () => void;
}

export default function CrmDashboardHeader({
  currentUser,
  loading,
  fetchData,
  onSignOut
}: CrmDashboardHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-[var(--border)]">
      <div>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-mono font-black uppercase text-emerald-500 tracking-wider">
            {currentUser ? `Active Session: ${currentUser.name} (${currentUser.role})` : 'Secure SQL Session Active'}
          </span>
        </div>
        <h2 className="text-3xl font-black text-[var(--color-text-primary)] mt-1">
          CRM Console <span className="bg-gradient-to-r from-[#2563eb] to-[#8b5cf6] bg-clip-text text-transparent">Suite</span>
        </h2>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {currentUser && (
          <div className="px-3.5 py-2 rounded-xl bg-[var(--input)] text-xs font-mono font-bold text-[var(--color-text-secondary)] border border-[var(--border)]">
            // ROLE: <span className="text-[var(--color-text-primary)] uppercase">{currentUser.role}</span>
          </div>
        )}
        
        <button
          onClick={fetchData}
          disabled={loading}
          className="px-4 py-2.5 rounded-xl glass-panel text-xs font-bold text-[var(--color-text-primary)] transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Activity className="w-3.5 h-3.5 text-[#2563eb]" />}
          <span>Sync Live DB</span>
        </button>

        <button
          onClick={onSignOut}
          className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 hover:bg-red-500 hover:text-white transition text-xs font-bold text-red-500 flex items-center gap-2 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
