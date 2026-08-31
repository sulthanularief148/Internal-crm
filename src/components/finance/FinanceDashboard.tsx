"use client";

import React, { useState } from 'react';
import ExecutiveOverview from './ExecutiveOverview';
import RevenueAnalytics from './RevenueAnalytics';
import ExpenseAnalytics from './ExpenseAnalytics';
import ProjectProfitability from './ProjectProfitability';
import CashFlowDashboard from './CashFlowDashboard';
import FinancialReports from './FinancialReports';

export default function FinanceDashboard() {
  const [activeView, setActiveView] = useState<'overview' | 'revenue' | 'expenses' | 'profitability' | 'cashflow' | 'reports'>('overview');

  const tabs = [
    { id: 'overview', label: 'Executive Overview' },
    { id: 'revenue', label: 'Revenue' },
    { id: 'expenses', label: 'Expenses' },
    { id: 'profitability', label: 'Project Profitability' },
    { id: 'cashflow', label: 'Cash Flow' },
    { id: 'reports', label: 'Financial Reports' },
  ];

  return (
    <div className="space-y-6">
      {/* Sub Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar border-b border-white/5 pb-4">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveView(tab.id as any)}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition whitespace-nowrap ${
              activeView === tab.id 
                ? 'bg-white/10 text-white' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="pt-2">
        {activeView === 'overview' && <ExecutiveOverview />}
        {activeView === 'revenue' && <RevenueAnalytics />}
        {activeView === 'expenses' && <ExpenseAnalytics />}
        {activeView === 'profitability' && <ProjectProfitability />}
        {activeView === 'cashflow' && <CashFlowDashboard />}
        {activeView === 'reports' && <FinancialReports />}
      </div>
    </div>
  );
}
