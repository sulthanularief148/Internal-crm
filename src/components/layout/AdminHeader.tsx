"use client";

import React from 'react';
import { Menu } from 'lucide-react';

interface AdminHeaderProps {
  setIsSidebarOpen: (val: boolean) => void;
}

export default function AdminHeader({ setIsSidebarOpen }: AdminHeaderProps) {
  return (
    <div className="md:hidden absolute top-0 left-0 w-full h-16 px-4 flex justify-between items-center bg-white/5 backdrop-blur-3xl border-b border-white/10 z-40">
      <h2 className="text-lg font-black text-white flex flex-col">
        <span className="text-purple-400 text-[8px] tracking-widest uppercase">Admin Portal</span>
        <span>WebFarm ERP</span>
      </h2>
      <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-white bg-white/5 rounded-lg hover:bg-white/10 transition">
        <Menu className="w-5 h-5" />
      </button>
    </div>
  );
}
