'use client';

import React from 'react';
import { Award, BarChart3, Building2, FileText, Globe, Send, Sparkles, Target, TrendingUp, X, Zap } from 'lucide-react';

export type GrowthModule = 'company-intel' | 'website-intel' | 'opportunities' | 'qualification' | 'recommendations' | 'audit-reports' | 'exec-assessments' | 'revenue-forecast' | 'outreach-automation';

interface GlobalSidebarProps {
  activeModule: GrowthModule;
  onSelectModule: (module: GrowthModule) => void;
  open?: boolean;
  onClose?: () => void;
}

const modules: { id: GrowthModule; label: string; icon: typeof BarChart3; color: string }[] = [
  { id: 'revenue-forecast', label: 'Revenue forecast', icon: BarChart3, color: 'text-emerald-300' },
  { id: 'company-intel', label: 'Company intelligence', icon: Building2, color: 'text-blue-300' },
  { id: 'website-intel', label: 'Website intelligence', icon: Globe, color: 'text-indigo-300' },
  { id: 'opportunities', label: 'Opportunity engine', icon: Target, color: 'text-violet-300' },
  { id: 'qualification', label: 'Lead qualification', icon: Zap, color: 'text-amber-300' },
  { id: 'recommendations', label: 'Recommendations', icon: Award, color: 'text-rose-300' },
  { id: 'audit-reports', label: 'Audit reports', icon: FileText, color: 'text-cyan-300' },
  { id: 'exec-assessments', label: 'Executive assessments', icon: TrendingUp, color: 'text-orange-300' },
  { id: 'outreach-automation', label: 'Outreach automation', icon: Send, color: 'text-pink-300' },
];

export function GlobalSidebar({ activeModule, onSelectModule, open = true, onClose }: GlobalSidebarProps) {
  return <aside className={`fixed inset-y-0 left-0 z-50 flex h-full w-[280px] shrink-0 flex-col border-r border-white/10 bg-[#090d18]/95 shadow-2xl backdrop-blur-xl transition-transform duration-300 lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
    <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
      <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-950/50"><Sparkles className="h-5 w-5 text-white" /></div><div><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-blue-300">Command center</p><h2 className="font-display text-lg font-bold tracking-tight text-white">GrowthOS</h2></div></div>
      <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden" aria-label="Close navigation"><X className="h-4 w-4" /></button>
    </div>
    <div className="flex-1 space-y-1 overflow-y-auto p-4 hide-scrollbar"><p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Revenue operations</p>
      {modules.map((module) => { const Icon = module.icon; const active = activeModule === module.id; return <button key={module.id} onClick={() => { onSelectModule(module.id); onClose?.(); }} className={`group flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-sm font-medium transition-all ${active ? 'border-blue-400/20 bg-gradient-to-r from-blue-600/25 to-violet-600/15 text-white shadow-inner' : 'border-transparent text-slate-400 hover:bg-white/5 hover:text-white'}`}><Icon className={`h-4 w-4 ${active ? module.color : 'text-slate-500 group-hover:text-slate-300'}`} /><span className="flex-1 text-left">{module.label}</span>{active && <span className="h-1.5 w-1.5 rounded-full bg-blue-300 shadow-[0_0_10px_#93c5fd]" />}</button>; })}
    </div>
    <div className="m-4 rounded-xl border border-emerald-400/15 bg-emerald-400/5 p-3"><div className="flex items-center gap-2 text-xs font-semibold text-emerald-300"><span className="h-2 w-2 rounded-full bg-emerald-400" />Systems operational</div><p className="mt-1 text-[11px] leading-4 text-slate-500">Data is scoped to your organization workspace.</p></div>
  </aside>;
}
