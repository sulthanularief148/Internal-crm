"use client";

import React, { useState, useEffect } from 'react';
import { Plus, Search, FileText, Download, MoreVertical, Edit2 } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export default function InvoiceList({ onCreateNew, onEdit }: { onCreateNew?: () => void, onEdit?: (inv: any) => void }) {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch invoices from our isolated REST API
    apiClient.fetch('/api/finance/invoices')
      .then(res => res.json())
      .then(data => {
        setInvoices(data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch invoices", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Invoices</h2>
          <p className="text-sm text-gray-400">Manage all client billing</p>
        </div>
        <button onClick={onCreateNew} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2">
          <Plus className="w-4 h-4" /> Create Invoice
        </button>
      </div>

      <div className="bg-[#0a0c10] border border-white/5 rounded-xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-white/5 flex gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search by invoice number or client..." 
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
                <th className="px-6 py-4 font-semibold">Invoice #</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold">Due</th>
                <th className="px-6 py-4 font-semibold">Total</th>
                <th className="px-6 py-4 font-semibold">Balance</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500 text-sm">
                    No invoices found. Create your first invoice!
                  </td>
                </tr>
              ) : (
                invoices.map((inv: any) => (
                  <tr key={inv.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-emerald-500" />
                        <span className="font-mono text-white font-medium">{inv.invoice_number}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${inv.status === 'Paid' ? 'bg-emerald-500/20 text-emerald-400' : inv.status === 'Draft' ? 'bg-gray-500/20 text-gray-400' : 'bg-amber-500/20 text-amber-400'}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">{inv.issue_date?.split('T')[0] || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-300">{inv.due_date?.split('T')[0] || '-'}</td>
                    <td className="px-6 py-4 text-sm font-bold text-white">{inv.currency} {Number(inv.grand_total).toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm font-bold text-amber-400">{inv.currency} {Number(inv.balance).toLocaleString()}</td>
                    <td className="px-6 py-4 text-right">
                       <button onClick={() => onEdit && onEdit(inv)} className="p-1 text-gray-400 hover:text-white transition"><Edit2 className="w-4 h-4" /></button>
                       <button className="p-1 text-gray-400 hover:text-white transition ml-2"><Download className="w-4 h-4" /></button>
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
