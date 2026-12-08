"use client";

import React from 'react';
import { Menu } from 'lucide-react';

interface AdminHeaderProps {
  setIsSidebarOpen: (val: boolean) => void;
}

export default function AdminHeader({ setIsSidebarOpen }: AdminHeaderProps) {
  return (
    <div className="md:hidden sticky top-0 left-0 w-full h-12 px-3 flex justify-between items-center bg-[#0c0c12]/90 border-b border-[var(--border)] z-40">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
          <img src="/icon.png" alt="" className="h-4 w-4 rounded brightness-200" />
        </div>
        <span className="text-[13px] font-semibold text-white tracking-tight">WebFarm</span>
      </div>
      <button
        onClick={() => setIsSidebarOpen(true)}
        className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-[var(--surface-hover)] transition-colors"
        aria-label="Open menu"
      >
        <Menu className="w-4 h-4" />
      </button>
    </div>
  );
}
