"use client";

import React from 'react';
import { Target, Activity, PauseCircle, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Project } from './types';

interface DashboardProps {
  projects: Project[];
}

export default function ProjectDashboard({ projects }: DashboardProps) {
  const total = projects.length;
  const active = projects.filter(p => !['Completed', 'Cancelled', 'On Hold', 'Planning'].includes(p.status)).length;
  const planning = projects.filter(p => p.status === 'Planning').length;
  const onHold = projects.filter(p => p.status === 'On Hold').length;
  const completed = projects.filter(p => p.status === 'Completed').length;
  
  const late = projects.filter(p => p.health === 'Off Track' || p.health === 'At Risk').length;
  const totalProgress = projects.reduce((acc, p) => acc + Number(p.completion_percentage || 0), 0);
  const avgProgress = total > 0 ? (totalProgress / total).toFixed(0) : 0;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6 print:hidden">
      <div className="glass-panel p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-1">
        <div className="flex items-center gap-2 text-[var(--color-text-secondary)]">
          <Target className="w-4 h-4"/> <span className="text-xs font-bold uppercase">Total</span>
        </div>
        <div className="text-2xl font-black text-[var(--color-text-primary)]">{total}</div>
      </div>
      <div className="glass-panel p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-1">
        <div className="flex items-center gap-2 text-blue-500">
          <Activity className="w-4 h-4"/> <span className="text-xs font-bold uppercase">Active</span>
        </div>
        <div className="text-2xl font-black text-blue-500">{active}</div>
      </div>
      <div className="glass-panel p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-1">
        <div className="flex items-center gap-2 text-purple-400">
          <Target className="w-4 h-4"/> <span className="text-xs font-bold uppercase">Planning</span>
        </div>
        <div className="text-2xl font-black text-purple-400">{planning}</div>
      </div>
      <div className="glass-panel p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-1">
        <div className="flex items-center gap-2 text-amber-500">
          <PauseCircle className="w-4 h-4"/> <span className="text-xs font-bold uppercase">On Hold</span>
        </div>
        <div className="text-2xl font-black text-amber-500">{onHold}</div>
      </div>
      <div className="glass-panel p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-1">
        <div className="flex items-center gap-2 text-green-500">
          <CheckCircle2 className="w-4 h-4"/> <span className="text-xs font-bold uppercase">Completed</span>
        </div>
        <div className="text-2xl font-black text-green-500">{completed}</div>
      </div>
      <div className="glass-panel p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-red-500">
            <AlertTriangle className="w-4 h-4"/> <span className="text-xs font-bold uppercase">Risk/Late</span>
          </div>
          <span className="text-[10px] bg-white/10 px-1.5 rounded text-gray-400">{avgProgress}% Avg</span>
        </div>
        <div className="text-2xl font-black text-red-500">{late}</div>
      </div>
    </div>
  );
}
