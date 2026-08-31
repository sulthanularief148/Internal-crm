"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Customer360WorkspaceProps {
  token: string;
  customerId: string;
}

const TABS = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'timeline', label: 'Timeline', icon: '⏱️' },
  { id: 'discovery', label: 'Discovery', icon: '🔍' },
  { id: 'website', label: 'Website', icon: '🌐' },
  { id: 'intelligence', label: 'Intelligence', icon: '🧠' },
  { id: 'opportunity', label: 'Opportunity', icon: '🎯' },
  { id: 'qualification', label: 'Qualification', icon: '✅' },
  { id: 'meetings', label: 'Meetings', icon: '📅' },
  { id: 'proposal', label: 'Proposal', icon: '📝' },
  { id: 'quotation', label: 'Quotation', icon: '💰' },
  { id: 'sow', label: 'SOW', icon: '📋' },
  { id: 'contract', label: 'Contract', icon: '✍️' },
  { id: 'projects', label: 'Projects', icon: '🚀' },
  { id: 'invoices', label: 'Invoices', icon: '🧾' },
  { id: 'payments', label: 'Payments', icon: '💳' },
  { id: 'support', label: 'Support', icon: '🎧' },
  { id: 'activity', label: 'Activity', icon: '⚡' },
  { id: 'documents', label: 'Documents', icon: '📁' },
  { id: 'audit', label: 'Audit', icon: '🔒' }
];

export default function Customer360Workspace({ token, customerId }: Customer360WorkspaceProps) {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200">
      
      {/* Sidebar Navigation */}
      <div className="w-64 flex-shrink-0 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 overflow-y-auto">
        <div className="p-6">
          <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">Customer 360</h2>
          <p className="text-sm text-slate-500 mt-1">Unified Commercial Engine</p>
        </div>
        
        <nav className="px-4 pb-6 space-y-1">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  isActive 
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' 
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className="mr-3 text-lg">{tab.icon}</span>
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header */}
        <header className="flex-shrink-0 border-b border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/20">
              {customerId?.substring(0,2).toUpperCase() || 'CU'}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white capitalize">
                {activeTab} Workspace
              </h1>
              <p className="text-sm text-slate-500">Customer ID: {customerId || 'New'}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
             <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
               Active Customer
             </span>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto p-8 relative">
           <AnimatePresence mode="wait">
             <motion.div
               key={activeTab}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -10 }}
               transition={{ duration: 0.2 }}
               className="h-full"
             >
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 shadow-sm h-full flex flex-col items-center justify-center text-center">
                    <div className="text-6xl mb-6 opacity-80">{TABS.find(t => t.id === activeTab)?.icon}</div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                       {TABS.find(t => t.id === activeTab)?.label} Engine
                    </h2>
                    <p className="text-slate-500 max-w-md mx-auto">
                      This module is connected to the BusinessOS workflow engine. Data is automatically inherited from the previous stage to ensure zero duplicate entry.
                    </p>
                    <button className="mt-8 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors shadow-lg shadow-blue-600/20">
                       Configure {activeTab}
                    </button>
                </div>
             </motion.div>
           </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
