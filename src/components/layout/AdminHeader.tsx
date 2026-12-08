"use client";

import React from 'react';
import { Menu } from 'lucide-react';

interface AdminHeaderProps {
  setIsSidebarOpen: (val: boolean) => void;
}

export default function AdminHeader({ setIsSidebarOpen }: AdminHeaderProps) {
  return (
    <div className="md:hidden absolute top-0 left-0 w-full h-16 px-4 flex justify-between items-center bg-white/5 backdrop-blur-3xl border-b border-white/10 z-40">
      <div className="flex items-center gap-2">
        <img src="/icon.png" alt="" className="h-8 w-8 rounded-lg" />
        <div className="leading-tight">
          <div className="text-sm font-black text-white">WebFarm Technovate</div>
          <div className="text-[9px] font-semibold uppercase tracking-widest text-purple-300">Admin</div>
        </div>
      </div>
      <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-white bg-white/5 rounded-lg hover:bg-white/10 transition" aria-label="Open menu">
        <Menu className="w-5 h-5" />
      </button>
    </div>
  );
}
