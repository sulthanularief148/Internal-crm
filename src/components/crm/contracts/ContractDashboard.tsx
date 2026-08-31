"use client";

import React from 'react';
import { FileText, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { Contract } from './types';

interface DashboardProps {
  contracts: Contract[];
  onCreateNew: () => void;
}

export default function ContractDashboard({ contracts, onCreateNew }: DashboardProps) {
  const total = contracts.length;
  const draft = contracts.filter(c => c.status === 'Draft' || c.status.includes('Review')).length;
  const approved = contracts.filter(c => c.status === 'Approved' || c.status === 'Signed').length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 print:hidden mb-6">
      <div className="glass-panel p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] space-y-2">
        <div className="flex items-center gap-2 text-[var(--color-text-secondary)]">
          <FileText className="w-4 h-4"/> 
          <span className="text-xs font-bold uppercase tracking-wider">Total Contracts</span>
        </div>
        <div className="text-3xl font-black text-[var(--color-text-primary)]">{total}</div>
      </div>
      <div className="glass-panel p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] space-y-2">
        <div className="flex items-center gap-2 text-amber-500">
          <Clock className="w-4 h-4"/> 
          <span className="text-xs font-bold uppercase tracking-wider">Under Review</span>
        </div>
        <div className="text-3xl font-black text-amber-500">{draft}</div>
      </div>
      <div className="glass-panel p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] space-y-2">
        <div className="flex items-center gap-2 text-green-500">
          <CheckCircle2 className="w-4 h-4"/> 
          <span className="text-xs font-bold uppercase tracking-wider">Approved/Signed</span>
        </div>
        <div className="text-3xl font-black text-green-500">{approved}</div>
      </div>
      <div className="glass-panel p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] space-y-2 flex flex-col justify-center items-center">
        <button 
          onClick={onCreateNew} 
          className="w-full h-full min-h-[60px] bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-black transition flex items-center justify-center shadow-lg"
        >
          NEW CONTRACT
        </button>
      </div>
    </div>
  );
}
