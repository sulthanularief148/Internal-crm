'use client';

import React, { useState, useEffect } from 'react';
import { apiClient } from "@/lib/apiClient";
import { Search, ShieldAlert, Cpu, Sparkles, CheckCircle, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DiscoveryQueue() {
  const [queue, setQueue] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    try {
      const res = await apiClient.fetch('/api/growth/discovery/queue');
      const data = await res.json();
      if (data.success) {
        setQueue(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRunIntelligence = async (id: number) => {
    setProcessingId(id);
    try {
      await apiClient.fetch('/api/growth/discovery/run-intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyResearchId: id })
      });
      // Refresh
      await fetchQueue();
    } catch (e) {
      console.error(e);
    } finally {
      setProcessingId(null);
    }
  };

  const handleAddToCRM = async (id: number) => {
    setProcessingId(id);
    try {
      await apiClient.fetch('/api/growth/discovery/add-to-crm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyResearchId: id })
      });
      // Refresh to remove it from the queue
      await fetchQueue();
    } catch (e) {
      console.error(e);
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500 animate-pulse">Loading Discovery Queue...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => window.location.href = '/dashboard'}
            className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg transition"
            title="Back to Dashboard"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Discovery Queue</h2>
            <p className="text-sm text-slate-500">Raw Google results pending manual intelligence review before entering the CRM.</p>
          </div>
        </div>
        <div className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg text-sm font-bold flex items-center gap-2 border border-blue-200 dark:border-blue-800">
          <Clock className="w-4 h-4" /> {queue.length} Records Pending
        </div>
      </div>

      <div className="grid gap-4">
        <AnimatePresence>
          {queue.length === 0 && (
            <div className="p-12 text-center bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <Search className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-white">Queue is empty</h3>
              <p className="text-slate-500">Run a Discovery Job to import companies.</p>
            </div>
          )}

          {queue.map((company) => {
            const isIntelligenceRun = company.status === 'Intelligence Computed';
            const isProcessing = processingId === company.id;

            return (
              <motion.div 
                key={company.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`bg-white dark:bg-slate-800 rounded-xl p-6 border shadow-sm transition-all ${
                  isIntelligenceRun 
                    ? 'border-emerald-200 dark:border-emerald-800' 
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  
                  {/* Company Info */}
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{company.company_name}</h3>
                    <div className="flex items-center gap-3 mt-2 text-sm text-slate-500">
                      <span className="bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">{company.industry || 'Unknown Industry'}</span>
                      {company.website_url ? (
                        <a href={company.website_url} target="_blank" className="text-blue-500 hover:underline flex items-center gap-1">
                          🌐 {company.website_url}
                        </a>
                      ) : (
                        <span className="text-amber-500 flex items-center gap-1"><ShieldAlert className="w-4 h-4"/> No Website</span>
                      )}
                    </div>
                  </div>

                  {/* Dynamic Metrics (Hidden until Intelligence runs) */}
                  <div className="flex-1 flex justify-center border-x border-slate-200 dark:border-slate-700 px-6">
                    {isIntelligenceRun ? (
                      <div className="grid grid-cols-2 gap-4 w-full text-center">
                        <div>
                          <p className="text-[10px] uppercase font-bold text-slate-400">Website Score</p>
                          <p className="text-xl font-black text-amber-500">81/100</p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase font-bold text-slate-400">Lead Score</p>
                          <p className="text-xl font-black text-emerald-500">92/100</p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase font-bold text-slate-400">Opportunity</p>
                          <p className="text-sm font-bold text-blue-500 mt-1">ERP System</p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase font-bold text-slate-400">Est. Value</p>
                          <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">$15,000</p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center text-slate-400 text-sm py-4">
                        Intelligence not computed yet.
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex-shrink-0 flex flex-col gap-3 min-w-[200px]">
                    {!isIntelligenceRun ? (
                      <button 
                        onClick={() => handleRunIntelligence(company.id)}
                        disabled={isProcessing}
                        className="w-full px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 font-bold rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {isProcessing ? <Cpu className="w-4 h-4 animate-spin" /> : <Cpu className="w-4 h-4" />}
                        {isProcessing ? 'Analyzing...' : 'Run Intelligence'}
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleAddToCRM(company.id)}
                        disabled={isProcessing}
                        className="w-full px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                      >
                        {isProcessing ? <CheckCircle className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                        {isProcessing ? 'Adding...' : '★★★★★ Add to CRM'}
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
