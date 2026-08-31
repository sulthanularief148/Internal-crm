"use client";

import React, { useState, useEffect } from 'react';
import { BarChart, LineChart, DonutChart } from './FinanceCharts';
import { DollarSign, Filter, Download } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export default function RevenueAnalytics() {
  const [trend, setTrend] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.fetch('/api/finance/revenue')
      .then(res => res.json())
      .then(data => {
        setTrend(data || []);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  // Mock data for donut charts since we don't have deep CRM linking yet
  const serviceData = [
    { name: 'Web Development', value: 45000 },
    { name: 'SEO Retainer', value: 12000 },
    { name: 'UI/UX Design', value: 25000 },
    { name: 'Hosting & Support', value: 8000 }
  ];

  const industryData = [
    { name: 'Healthcare', value: 35000 },
    { name: 'E-commerce', value: 28000 },
    { name: 'Finance', value: 15000 },
    { name: 'Real Estate', value: 12000 }
  ];

  if (loading) {
    return <div className="h-64 flex items-center justify-center text-gray-500 animate-pulse">Loading Revenue Data...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-emerald-400" /> Revenue Analytics
          </h2>
          <p className="text-sm text-gray-400">Deep dive into revenue streams and growth</p>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 bg-white/5 border border-white/10 rounded text-sm text-gray-300 flex items-center gap-2 hover:bg-white/10">
            <Filter className="w-4 h-4" /> Filter
          </button>
          <button className="px-3 py-1.5 bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 rounded text-sm font-bold flex items-center gap-2 hover:bg-emerald-600/30">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 shadow-xl">
          <h3 className="text-base font-bold text-white mb-6">Monthly Revenue Collection</h3>
          <BarChart 
            data={trend.map(t => ({ name: t.month, Collected: t.revenue }))} 
            series={[{ key: 'Collected', name: 'Collected ($)', color: '#10b981' }]} 
            height={300} 
          />
        </div>

        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 shadow-xl">
          <h3 className="text-base font-bold text-white mb-6">Revenue Growth Trajectory</h3>
          <LineChart 
            data={trend.map(t => ({ name: t.month, Trend: t.revenue }))} 
            series={[{ key: 'Trend', name: 'Growth', color: '#3b82f6' }]} 
            height={300} 
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 shadow-xl flex flex-col">
          <h3 className="text-base font-bold text-white mb-6">Revenue by Service Line</h3>
          <div className="flex-1 flex items-center">
            <DonutChart data={serviceData} height={250} />
            <div className="space-y-3">
              {serviceData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'][i] }} />
                  <span className="text-gray-300 w-32">{d.name}</span>
                  <span className="text-white font-bold">${d.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 shadow-xl flex flex-col">
          <h3 className="text-base font-bold text-white mb-6">Revenue by Industry</h3>
          <div className="flex-1 flex items-center">
            <DonutChart data={industryData} height={250} />
            <div className="space-y-3">
              {industryData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'][i] }} />
                  <span className="text-gray-300 w-24">{d.name}</span>
                  <span className="text-white font-bold">${d.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
