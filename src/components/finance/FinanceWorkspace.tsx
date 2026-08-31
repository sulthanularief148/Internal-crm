"use client";

import React, { useState } from 'react';
import FinanceDashboard from './FinanceDashboard';
import InvoiceManager from './InvoiceManager';
import PaymentManager from './PaymentManager';
import ExpenseManager from './ExpenseManager';
import { DollarSign, FileText, CreditCard, Receipt, BarChart3 } from 'lucide-react';

export default function FinanceWorkspace() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'invoices' | 'payments' | 'expenses'>('dashboard');

  return (
    <div className="flex flex-col h-full bg-[#05070a] text-white overflow-hidden relative">
      <div className="absolute top-0 right-0 w-1/2 h-64 bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <div className="px-8 py-6 border-b border-white/5 bg-[#0a0c10]/80 backdrop-blur-md z-10 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Finance OS
            </h1>
            <p className="text-sm text-gray-400 font-mono mt-1">Revenue, Invoices & Expenses</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-8 py-4 border-b border-white/5 bg-[#0a0c10]/50 z-10 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${activeTab === 'dashboard' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'}`}
          >
            <BarChart3 className="w-4 h-4" /> Dashboard
          </button>
          <button
            onClick={() => setActiveTab('invoices')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${activeTab === 'invoices' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'}`}
          >
            <FileText className="w-4 h-4" /> Invoices
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${activeTab === 'payments' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'}`}
          >
            <CreditCard className="w-4 h-4" /> Payments
          </button>
          <button
            onClick={() => setActiveTab('expenses')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${activeTab === 'expenses' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'}`}
          >
            <Receipt className="w-4 h-4" /> Expenses
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-8 z-10 custom-scrollbar">
        {activeTab === 'dashboard' && <FinanceDashboard />}
        {activeTab === 'invoices' && <InvoiceManager />}
        {activeTab === 'payments' && <PaymentManager />}
        {activeTab === 'expenses' && <ExpenseManager />}
      </div>
    </div>
  );
}
