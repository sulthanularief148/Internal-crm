"use client";

import React, { useState, useEffect } from 'react';
import { Briefcase, AlertTriangle, CheckCircle2, TrendingDown } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export default function ProjectProfitability() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.fetch('/api/finance/profitability')
      .then(res => res.json())
      .then(data => {
        setProjects(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  if (loading) {
    return <div className="h-64 flex items-center justify-center text-gray-500 animate-pulse">Calculating Profitability...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-400" /> Project Profitability
          </h2>
          <p className="text-sm text-gray-400">Track profit margins and health across all projects</p>
        </div>
      </div>

      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-xs text-gray-400 uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">Project ID</th>
                <th className="px-6 py-4 font-semibold text-right">Contract Value</th>
                <th className="px-6 py-4 font-semibold text-right">Revenue</th>
                <th className="px-6 py-4 font-semibold text-right text-rose-400">Expenses</th>
                <th className="px-6 py-4 font-semibold text-right text-emerald-400">Net Profit</th>
                <th className="px-6 py-4 font-semibold text-center">Margin</th>
                <th className="px-6 py-4 font-semibold text-center">Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {projects.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500 text-sm">
                    No project financial data available.
                  </td>
                </tr>
              ) : (
                projects.map((p: any) => (
                  <tr key={p.project_id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-6 py-4 text-sm font-bold text-white">
                      #{p.project_id}
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-gray-300">
                      ${p.contract_value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-white font-medium">
                      ${p.revenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-rose-400">
                      ${p.total_expense.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-sm text-right font-bold text-emerald-400">
                      ${p.profit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="inline-flex items-center gap-2">
                        <div className="w-16 bg-white/10 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-full ${p.profit_margin < 0 ? 'bg-rose-500' : p.profit_margin < 20 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                            style={{ width: `${Math.min(Math.max(p.profit_margin, 0), 100)}%` }} 
                          />
                        </div>
                        <span className="text-xs font-mono text-gray-400">{p.profit_margin.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${
                        p.health === 'Good' ? 'bg-emerald-500/10 text-emerald-400' :
                        p.health === 'Warning' ? 'bg-amber-500/10 text-amber-400' :
                        'bg-rose-500/10 text-rose-400'
                      }`}>
                        {p.health === 'Good' && <CheckCircle2 className="w-4 h-4" />}
                        {p.health === 'Warning' && <AlertTriangle className="w-4 h-4" />}
                        {p.health === 'Danger' && <TrendingDown className="w-4 h-4" />}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
