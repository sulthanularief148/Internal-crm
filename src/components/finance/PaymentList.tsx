"use client";

import React, { useState, useEffect } from 'react';
import { Plus, Search, CreditCard, Download, MoreVertical } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export default function PaymentList({ onCreateNew, onViewDetails }: { onCreateNew?: () => void, onViewDetails?: (payment: any) => void }) {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState({ today: 0, monthly: 0, collected: 0, outstanding: 0, overdue: 0, avgTime: 0 });

  useEffect(() => {
    // Fetch payments from our isolated REST API
    apiClient.fetch('/api/finance/payments')
      .then(res => res.json())
      .then(data => {
        setPayments(data || []);
        
        // Calculate basic KPIs
        const todayStr = new Date().toISOString().split('T')[0];
        const monthStr = todayStr.substring(0, 7);
        const todayTotal = (data || []).filter((p: any) => p.payment_date?.startsWith(todayStr)).reduce((acc: number, curr: any) => acc + Number(curr.amount), 0);
        const monthTotal = (data || []).filter((p: any) => p.payment_date?.startsWith(monthStr)).reduce((acc: number, curr: any) => acc + Number(curr.amount), 0);
        const collectedTotal = (data || []).reduce((acc: number, curr: any) => acc + Number(curr.amount), 0);
        
        setKpis(prev => ({ ...prev, today: todayTotal, monthly: monthTotal, collected: collectedTotal }));
        
        // Fetch outstanding from invoices
        apiClient.fetch('/api/finance/invoices').then(res => res.json()).then(invData => {
           const out = (invData || []).reduce((acc: number, curr: any) => acc + Number(curr.balance), 0);
           const overdueTotal = (invData || []).filter((inv: any) => inv.due_date && new Date(inv.due_date) < new Date() && inv.status !== 'Paid').reduce((acc: number, curr: any) => acc + Number(curr.balance), 0);
           setKpis(prev => ({ ...prev, outstanding: out, overdue: overdueTotal, avgTime: 12 })); // Mock avg time for now
        }).catch(() => {});
        
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch payments", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Payments</h2>
          <p className="text-sm text-gray-400">Track all incoming revenue</p>
        </div>
        <button onClick={onCreateNew} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2">
          <Plus className="w-4 h-4" /> Record Payment
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-[#0a0c10] border border-white/5 rounded-xl p-4">
          <div className="text-gray-400 text-xs mb-1 font-bold">Today's Collections</div>
          <div className="text-xl font-bold text-white">${kpis.today.toLocaleString()}</div>
        </div>
        <div className="bg-[#0a0c10] border border-white/5 rounded-xl p-4">
          <div className="text-gray-400 text-xs mb-1 font-bold">Monthly Collections</div>
          <div className="text-xl font-bold text-white">${kpis.monthly.toLocaleString()}</div>
        </div>
        <div className="bg-[#0a0c10] border border-white/5 rounded-xl p-4">
          <div className="text-gray-400 text-xs mb-1 font-bold">Outstanding</div>
          <div className="text-xl font-bold text-amber-400">${kpis.outstanding.toLocaleString()}</div>
        </div>
        <div className="bg-[#0a0c10] border border-white/5 rounded-xl p-4">
          <div className="text-gray-400 text-xs mb-1 font-bold">Overdue</div>
          <div className="text-xl font-bold text-red-400">${kpis.overdue.toLocaleString()}</div>
        </div>
        <div className="bg-[#0a0c10] border border-white/5 rounded-xl p-4">
          <div className="text-gray-400 text-xs mb-1 font-bold">Collection Rate</div>
          <div className="text-xl font-bold text-emerald-400">
            {kpis.collected + kpis.outstanding > 0 
              ? Math.round((kpis.collected / (kpis.collected + kpis.outstanding)) * 100) 
              : 0}%
          </div>
        </div>
        <div className="bg-[#0a0c10] border border-white/5 rounded-xl p-4">
          <div className="text-gray-400 text-xs mb-1 font-bold">Avg Collection</div>
          <div className="text-xl font-bold text-white">{kpis.avgTime} days</div>
        </div>
      </div>

      <div className="bg-[#0a0c10] border border-white/5 rounded-xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-white/5 flex gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search by reference or transaction ID..." 
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-8 flex items-center justify-center">
             <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-xs text-gray-400 uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">Reference</th>
                <th className="px-6 py-4 font-semibold">Invoice ID</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold">Method</th>
                <th className="px-6 py-4 font-semibold">Amount</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500 text-sm">
                    No payments recorded yet.
                  </td>
                </tr>
              ) : (
                payments.map((pay: any) => (
                  <tr key={pay.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-emerald-500" />
                        <span className="font-mono text-white font-medium">{pay.payment_reference}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300 font-mono">
                      {pay.invoice_id ? `#${pay.invoice_id}` : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">{pay.date?.split('T')[0] || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-300">{pay.method}</td>
                    <td className="px-6 py-4 text-sm font-bold text-emerald-400">+ ${Number(pay.amount).toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${pay.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                        {pay.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2 justify-end">
                        <button onClick={() => onViewDetails && onViewDetails(pay)} className="p-1 text-gray-400 hover:text-white transition"><CreditCard className="w-4 h-4" /></button>
                        <button className="p-1 text-gray-400 hover:text-white transition"><Download className="w-4 h-4" /></button>
                        <button className="p-1 text-gray-400 hover:text-white transition"><MoreVertical className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
