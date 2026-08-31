"use client";

import React, { useState, useEffect } from 'react';
import { AreaChart, BarChart } from './FinanceCharts';
import { RefreshCcw, Download } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export default function CashFlowDashboard() {
  const [cashFlow, setCashFlow] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.fetch('/api/finance/cashflow')
      .then(res => res.json())
      .then(data => {
        setCashFlow(data || []);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  if (loading) {
    return <div className="h-64 flex items-center justify-center text-gray-500 animate-pulse">Calculating Cash Flow...</div>;
  }

  // Calculate totals
  const totalInflow = cashFlow.reduce((sum, item) => sum + item.inflow, 0);
  const totalOutflow = cashFlow.reduce((sum, item) => sum + item.outflow, 0);
  const netCash = totalInflow - totalOutflow;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <RefreshCcw className="w-5 h-5 text-cyan-400" /> Cash Flow Dashboard
          </h2>
          <p className="text-sm text-gray-400">Track Money In vs Money Out</p>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 bg-cyan-600/20 border border-cyan-500/30 text-cyan-400 rounded text-sm font-bold flex items-center gap-2 hover:bg-cyan-600/30 transition">
            <Download className="w-4 h-4" /> Statement
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#0a0c10] border border-white/10 p-6 rounded-2xl">
          <p className="text-sm text-gray-400 font-mono mb-2">Total Cash Inflow</p>
          <h3 className="text-3xl font-black text-white">${totalInflow.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
        </div>
        <div className="bg-[#0a0c10] border border-white/10 p-6 rounded-2xl">
          <p className="text-sm text-gray-400 font-mono mb-2">Total Cash Outflow</p>
          <h3 className="text-3xl font-black text-white">${totalOutflow.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
        </div>
        <div className="bg-gradient-to-br from-cyan-500/20 to-cyan-900/20 border border-cyan-500/30 p-6 rounded-2xl">
          <p className="text-sm text-cyan-400 font-mono mb-2">Net Cash Position</p>
          <h3 className="text-3xl font-black text-white">${netCash.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
        </div>
      </div>

      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 shadow-xl">
        <h3 className="text-base font-bold text-white mb-6">Cash Flow Trend (In vs Out)</h3>
        <AreaChart 
          data={cashFlow.map(c => ({ name: c.month, Inflow: c.inflow, Outflow: c.outflow }))} 
          series={[
            { key: 'Inflow', name: 'Money In ($)', color: '#10b981' },
            { key: 'Outflow', name: 'Money Out ($)', color: '#ef4444' }
          ]} 
          height={400} 
        />
      </div>
      
      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 shadow-xl">
        <h3 className="text-base font-bold text-white mb-6">Net Cash Flow (Monthly)</h3>
        <BarChart 
          data={cashFlow.map(c => ({ name: c.month, Net: c.net }))} 
          series={[{ key: 'Net', name: 'Net Cash ($)', color: '#06b6d4' }]} 
          height={300} 
        />
      </div>
    </div>
  );
}
