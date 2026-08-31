"use client";

import React, { useState, useEffect } from 'react';
import { TrendingUp, ArrowUpRight, ArrowDownRight, Clock, DollarSign, Briefcase, Users, LayoutDashboard } from 'lucide-react';
import { AreaChart, BarChart } from './FinanceCharts';
import { apiClient } from "@/lib/apiClient";

export default function ExecutiveOverview() {
  const [kpis, setKpis] = useState<any>(null);
  const [trend, setTrend] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiClient.fetch('/api/finance/dashboard').then(res => res.json()),
      apiClient.fetch('/api/finance/revenue').then(res => res.json())
    ]).then(([kpiData, trendData]) => {
      setKpis(kpiData);
      setTrend(trendData || []);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-pulse">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-white/5 border border-white/10 rounded-xl h-32" />
        ))}
        <div className="col-span-1 md:col-span-4 bg-white/5 border border-white/10 rounded-xl h-80" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-2">
        <LayoutDashboard className="w-5 h-5 text-emerald-400" />
        <h2 className="text-xl font-bold text-white">Executive Overview</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-900/20 border border-emerald-500/30 p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/20 rounded-full blur-xl group-hover:bg-emerald-500/30 transition-all" />
          <p className="text-sm text-emerald-400 font-mono mb-2">Collected Revenue</p>
          <h3 className="text-3xl font-black text-white mb-2">
            ${(kpis?.totalRevenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-xs text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> All Time
          </p>
        </div>

        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl hover:bg-white/10 transition-all">
          <p className="text-sm text-gray-400 font-mono mb-2">Outstanding AR</p>
          <h3 className="text-3xl font-black text-white mb-2">
            ${(kpis?.outstandingRevenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-xs text-amber-400 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Awaiting Payment
          </p>
        </div>

        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl hover:bg-white/10 transition-all">
          <p className="text-sm text-gray-400 font-mono mb-2">Total Expenses</p>
          <h3 className="text-3xl font-black text-white mb-2">
            ${(kpis?.totalExpenses || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-xs text-rose-400 flex items-center gap-1">
            <ArrowDownRight className="w-3 h-3" /> Operating Costs
          </p>
        </div>

        <div className="bg-gradient-to-br from-blue-500/20 to-indigo-900/20 border border-blue-500/30 p-6 rounded-2xl relative overflow-hidden group">
          <p className="text-sm text-blue-400 font-mono mb-2">Net Profit Margin</p>
          <h3 className="text-3xl font-black text-white mb-2">
            {kpis?.profitMargin || '0.0'}%
          </h3>
          <p className="text-xs text-blue-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Margin Health
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#0a0c10] border border-white/10 rounded-2xl p-6 shadow-xl">
          <h3 className="text-lg font-bold text-white mb-6">Revenue Growth Trend</h3>
          <AreaChart 
            data={trend.map(t => ({ name: t.month, Revenue: t.revenue }))} 
            series={[{ key: 'Revenue', name: 'Collected Revenue', color: '#10b981' }]} 
            height={320} 
          />
        </div>

        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white mb-6">Financial Summary</h3>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Gross Profit</span>
                  <span className="text-white font-bold">${(kpis?.netProfit || 0).toLocaleString()}</span>
                </div>
                <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                  <div className="bg-blue-500 h-full" style={{ width: `${Math.min(Number(kpis?.profitMargin || 0), 100)}%` }} />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Collection Rate</span>
                  <span className="text-white font-bold">
                    {kpis?.totalRevenue ? ((kpis.totalRevenue / (kpis.totalRevenue + kpis.outstandingRevenue)) * 100).toFixed(1) : 0}%
                  </span>
                </div>
                <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${kpis?.totalRevenue ? ((kpis.totalRevenue / (kpis.totalRevenue + kpis.outstandingRevenue)) * 100) : 0}%` }} />
                </div>
              </div>
            </div>
          </div>
          
          <div className="pt-6 mt-6 border-t border-white/10">
            <button className="w-full py-3 bg-white/5 hover:bg-white/10 text-white rounded-lg font-bold transition">
              Download Executive Brief
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
