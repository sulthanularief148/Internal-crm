"use client";

import React from 'react';
import Link from 'next/link';
import { X, Loader2 } from 'lucide-react';

interface AdminSidebarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (val: boolean) => void;
  currentUser: { email?: string; username: string; role: string; name: string } | null;
  activeSubTab: string;
  setActiveSubTab: (tab: string) => void;
  setSelectedLead: (lead: any) => void;
  fetchData: () => void;
  loading: boolean;
}

export default function AdminSidebar({
  isSidebarOpen,
  setIsSidebarOpen,
  currentUser,
  activeSubTab,
  setActiveSubTab,
  setSelectedLead,
  fetchData,
  loading
}: AdminSidebarProps) {
  
  const handleNav = (tab: string) => {
    setActiveSubTab(tab);
    setSelectedLead(null);
    setIsSidebarOpen(false);
  };

  const handleSignOut = () => {
    if (window.confirm('Sign out?')) {
      localStorage.removeItem('crm_current_user');
      localStorage.removeItem('crm_token');
      localStorage.removeItem('crm_users');
      localStorage.removeItem('crm_developer_tasks');
      window.location.href = '/login';
    }
  };

  return (
    <>
      {isSidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className={`
        fixed md:relative top-0 left-0 h-[calc(100vh-2rem)] w-64 bg-white/5 backdrop-blur-3xl border border-white/10 rounded-3xl m-4 flex flex-col shadow-[0_0_40px_rgba(0,0,0,0.3)] shrink-0 print:hidden z-50 transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="absolute right-0 top-0 w-px h-full bg-gradient-to-b from-transparent via-purple-500/20 to-transparent pointer-events-none" />
        
        <div className="p-6 border-b border-white/10 relative flex justify-between items-center">
          <Link href="/" className="block hover:opacity-80 transition-opacity">
            <h2 className="text-xl font-black text-white flex flex-col">
                <span className="text-purple-400 text-[10px] tracking-widest uppercase">Admin Portal</span>
                <span>WebFarm ERP</span>
            </h2>
          </Link>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden p-1 text-gray-400 hover:text-white bg-white/5 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 bg-white/5 mx-4 mt-4 rounded-xl border border-white/5 flex items-center gap-3 shadow-inner">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
            {currentUser?.name?.charAt(0) || 'U'}
          </div>
          <div>
            <div className="text-xs font-bold text-white">{currentUser?.name || 'Session'}</div>
            <div className="text-[10px] text-gray-400 font-mono">{currentUser?.role || 'Secure'}</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 hide-scrollbar">
          <div className="text-[9px] font-mono text-gray-500 uppercase tracking-widest mb-2 px-2 mt-4">Pipeline</div>
          <button onClick={() => handleNav('overview')} className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${activeSubTab === 'overview' ? 'bg-blue-600/20 text-blue-400 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>📊 Dashboard</button>
          <button onClick={() => handleNav('leads')} className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${activeSubTab === 'leads' ? 'bg-purple-600/20 text-purple-400 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>💼 Leads &amp; Inquiries</button>
          <button onClick={() => handleNav('subscribers')} className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${activeSubTab === 'subscribers' ? 'bg-blue-600/20 text-blue-400 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>📬 Subscribers</button>
          <button onClick={() => handleNav('intel-research')} className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${activeSubTab === 'intel-research' ? 'bg-blue-600/20 text-blue-400 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>🏢 Companies</button>

          <div className="text-[9px] font-mono text-gray-500 uppercase tracking-widest mb-2 px-2 mt-5">Delivery</div>
          <button onClick={() => handleNav('intel-sow')} className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${activeSubTab === 'intel-sow' ? 'bg-purple-600/20 text-purple-400 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>📝 SOW</button>
          <button onClick={() => handleNav('intel-contracts')} className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${activeSubTab === 'intel-contracts' ? 'bg-purple-600/20 text-purple-400 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>📑 Contracts</button>
          <button onClick={() => handleNav('intel-projects')} className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${activeSubTab === 'intel-projects' ? 'bg-purple-600/20 text-purple-400 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>📁 Projects</button>
          <button onClick={() => handleNav('intel-finance')} className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${activeSubTab === 'intel-finance' ? 'bg-emerald-600/20 text-emerald-400 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>💳 Finance</button>

          <div className="text-[9px] font-mono text-gray-500 uppercase tracking-widest mb-2 px-2 mt-5">Content</div>
          <button onClick={() => handleNav('blogs')} className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${activeSubTab === 'blogs' ? 'bg-indigo-600/20 text-indigo-400 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>✍️ Blog &amp; Insights</button>

          {(currentUser?.role === 'Admin' || currentUser?.role === 'Owner') && (
            <>
              <div className="text-[9px] font-mono text-gray-500 uppercase tracking-widest mb-2 px-2 mt-5">Administration</div>
          <button onClick={() => handleNav('team')} className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${activeSubTab === 'team' ? 'bg-emerald-600/20 text-emerald-400 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>👥 Team</button>
            </>
          )}
        </div>

        <div className="p-4 border-t border-white/5 space-y-3 bg-[#0a0c10]">
          <button onClick={fetchData} disabled={loading} className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] text-white text-xs font-bold transition flex justify-center items-center gap-2">
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Sync Database'}
          </button>
          <button onClick={handleSignOut} className="w-full py-2.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold transition border border-red-500/20">Sign Out</button>
        </div>
      </div>
    </>
  );
}
