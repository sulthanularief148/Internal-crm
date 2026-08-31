"use client";

import React, { useState, useEffect } from 'react';
import { BarChart, DonutChart } from './FinanceCharts';
import { Receipt, Filter, Download } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export default function ExpenseAnalytics() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.fetch('/api/finance/expenses')
      .then(res => res.json())
      .then(data => {
        setExpenses(data || []);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  // Aggregate by category
  const categoryMap: any = {};
  if (Array.isArray(expenses)) {
    expenses.forEach(e => {
      const cat = e.category_name || 'Uncategorized';
      categoryMap[cat] = (categoryMap[cat] || 0) + parseFloat(e.amount || 0);
    });
  }
  const categoryData = Object.keys(categoryMap).map(k => ({ name: k, value: categoryMap[k] })).sort((a, b) => b.value - a.value).slice(0, 5);

  // Aggregate by Vendor
  const vendorMap: any = {};
  if (Array.isArray(expenses)) {
    expenses.forEach(e => {
      const ven = e.vendor_name || 'Internal';
      vendorMap[ven] = (vendorMap[ven] || 0) + parseFloat(e.amount || 0);
    });
  }
  const vendorData = Object.keys(vendorMap).map(k => ({ name: k, value: vendorMap[k] })).sort((a, b) => b.value - a.value).slice(0, 5);

  if (loading) {
    return <div className="h-64 flex items-center justify-center text-gray-500 animate-pulse">Loading Expense Data...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Receipt className="w-5 h-5 text-rose-400" /> Expense Analytics
          </h2>
          <p className="text-sm text-gray-400">Track operational costs and vendor spend</p>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 bg-white/5 border border-white/10 rounded text-sm text-gray-300 flex items-center gap-2 hover:bg-white/10">
            <Filter className="w-4 h-4" /> Filter
          </button>
          <button className="px-3 py-1.5 bg-white/5 border border-white/10 rounded text-sm text-gray-300 flex items-center gap-2 hover:bg-white/10">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 shadow-xl flex flex-col">
          <h3 className="text-base font-bold text-white mb-6">Top Expense Categories</h3>
          {categoryData.length > 0 ? (
            <div className="flex-1 flex items-center">
              <DonutChart data={categoryData} height={250} />
              <div className="space-y-3">
                {categoryData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444'][i] }} />
                    <span className="text-gray-300 w-32 truncate" title={d.name}>{d.name}</span>
                    <span className="text-white font-bold">${d.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-gray-500">No expense data available</div>
          )}
        </div>

        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 shadow-xl">
          <h3 className="text-base font-bold text-white mb-6">Top Vendors by Spend</h3>
          {vendorData.length > 0 ? (
            <BarChart 
              data={vendorData.map(v => ({ name: v.name, Spend: v.value }))} 
              series={[{ key: 'Spend', name: 'Vendor Spend ($)', color: '#ef4444' }]} 
              height={300} 
            />
          ) : (
            <div className="flex items-center justify-center h-full text-sm text-gray-500">No vendor data available</div>
          )}
        </div>
      </div>
    </div>
  );
}
