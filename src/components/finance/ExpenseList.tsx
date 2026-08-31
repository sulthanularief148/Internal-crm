"use client";

import React, { useState, useEffect } from 'react';
import { Plus, Search, Receipt, Download, MoreVertical, DollarSign, Activity, PieChart, Users, Building, Filter } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export default function ExpenseList({ onNewExpense, onManageVendors }: { onNewExpense: () => void, onManageVendors: () => void }) {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // KPIs
  const [totalMonth, setTotalMonth] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [avgMonth, setAvgMonth] = useState(0);

  useEffect(() => {
    apiClient.fetch('/api/finance/expenses')
      .then(res => res.json())
      .then(data => {
        setExpenses(data || []);
        
        // Calculate KPIs
        const currentMonth = new Date().getMonth();
        let monthTotal = 0;
        let pending = 0;
        
        data.forEach((e: any) => {
          if (new Date(e.expense_date).getMonth() === currentMonth) {
            monthTotal += Number(e.amount);
          }
          if (e.status === 'Submitted') {
            pending++;
          }
        });
        
        setTotalMonth(monthTotal);
        setPendingCount(pending);
        setAvgMonth(monthTotal > 0 ? monthTotal / 1 : 0); // Simplified for this sprint
        
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch expenses", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Expenses</h2>
          <p className="text-sm text-gray-400">Track and manage company and project costs</p>
        </div>
        <div className="flex gap-2">
          <button onClick={onManageVendors} className="bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 border border-white/10">
            <Building className="w-4 h-4" /> Vendors
          </button>
          <button onClick={onNewExpense} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2">
            <Plus className="w-4 h-4" /> Record Expense
          </button>
        </div>
      </div>

      {/* KPIs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0a0c10] border border-white/5 p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
              <DollarSign className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2 py-1 rounded">This Month</span>
          </div>
          <div className="text-sm font-medium text-gray-400 mb-1">Total Expenses</div>
          <div className="text-2xl font-black text-white">${totalMonth.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
        </div>

        <div className="bg-[#0a0c10] border border-white/5 p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-400">
              <Activity className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-orange-400 bg-orange-500/10 px-2 py-1 rounded">Pending</span>
          </div>
          <div className="text-sm font-medium text-gray-400 mb-1">Awaiting Approval</div>
          <div className="text-2xl font-black text-white">{pendingCount} <span className="text-base font-normal text-gray-500">records</span></div>
        </div>

        <div className="bg-[#0a0c10] border border-white/5 p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
              <PieChart className="w-5 h-5" />
            </div>
          </div>
          <div className="text-sm font-medium text-gray-400 mb-1">Avg. Monthly Spend</div>
          <div className="text-2xl font-black text-white">${avgMonth.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
        </div>
        
        <div className="bg-[#0a0c10] border border-white/5 p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-sm font-medium text-gray-400 mb-1">Total Vendors</div>
          <div className="text-2xl font-black text-white">-</div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-[#0a0c10] border border-white/5 rounded-xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-white/5 flex gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search expenses by vendor or reference..." 
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
          <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-gray-300 flex items-center gap-2 hover:bg-white/10 transition">
            <Filter className="w-4 h-4" /> Filter
          </button>
        </div>

        {loading ? (
          <div className="p-12 flex items-center justify-center">
             <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-xs text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold whitespace-nowrap">Expense #</th>
                  <th className="px-6 py-4 font-semibold">Vendor & Category</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold">Project Allocation</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold text-right">Amount</th>
                  <th className="px-6 py-4 font-semibold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500 text-sm">
                      <div className="flex flex-col items-center justify-center">
                        <Receipt className="w-12 h-12 text-gray-600 mb-3" />
                        <p>No expenses recorded yet.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  expenses.map((exp: any) => (
                    <tr key={exp.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="px-6 py-4 text-sm font-mono text-emerald-400">
                        {exp.expense_number}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-white text-sm">{exp.vendor_name || 'Internal'}</div>
                        <div className="text-xs text-gray-400">{exp.category_name || 'Uncategorized'}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">{exp.expense_date?.split('T')[0] || '-'}</td>
                      <td className="px-6 py-4 text-sm text-gray-300 font-mono">
                        {exp.project_id ? `#${exp.project_id}` : 'General / Ops'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                          exp.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' :
                          exp.status === 'Rejected' ? 'bg-red-500/10 text-red-400' :
                          exp.status === 'Paid' ? 'bg-blue-500/10 text-blue-400' :
                          'bg-orange-500/10 text-orange-400'
                        }`}>
                          {exp.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="font-bold text-white">${Number(exp.amount).toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
                        <div className="text-xs text-gray-500">{exp.currency}</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition">
                          <button className="p-1.5 bg-white/5 rounded text-gray-400 hover:text-white hover:bg-white/10 transition"><Download className="w-4 h-4" /></button>
                          <button className="p-1.5 bg-white/5 rounded text-gray-400 hover:text-white hover:bg-white/10 transition"><MoreVertical className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
