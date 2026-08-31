'use client';

import React, { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle2, Clock, AlertTriangle, FileText, BarChart2 } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export default function DiscoveryJobDetail({ jobId, onBack }: { jobId: string, onBack: () => void }) {
  const [activeTab, setActiveTab] = useState<'Overview' | 'Timeline' | 'Logs' | 'Summary'>('Overview');
  const [summary, setSummary] = useState<any>(null);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const [sumRes, timeRes, logRes] = await Promise.all([
          apiClient.fetch(`/api/growth/discovery/execution-summary?jobId=${jobId}`).then(r => r.json()),
          apiClient.fetch(`/api/growth/discovery/timeline?jobId=${jobId}`).then(r => r.json()),
          apiClient.fetch(`/api/growth/discovery/logs?jobId=${jobId}`).then(r => r.json())
        ]);
        setSummary(sumRes.data);
        setTimeline(timeRes.data);
        setLogs(logRes.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [jobId]);

  if (loading) return <div className="p-10 text-center text-gray-500 animate-pulse">Loading Job Details...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-white transition">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-3">
            Job Details <span className="text-blue-500 font-mono text-sm bg-blue-500/10 px-2 py-1 rounded">{jobId}</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1 font-mono">End-to-End Execution Trace</p>
        </div>
      </div>

      <div className="flex space-x-1 bg-gray-900/50 p-1 rounded-xl w-fit border border-white/5">
        {['Overview', 'Timeline', 'Logs', 'Summary'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === tab ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Overview' && summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-panel p-6 rounded-2xl border border-[var(--border)]">
            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest font-bold">Companies Found</p>
            <p className="text-3xl font-black mt-2 text-white">{summary.companiesFound}</p>
          </div>
          <div className="glass-panel p-6 rounded-2xl border border-[var(--border)]">
            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest font-bold">Companies Imported</p>
            <p className="text-3xl font-black mt-2 text-blue-400">{summary.companiesImported}</p>
          </div>
          <div className="glass-panel p-6 rounded-2xl border border-[var(--border)]">
            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest font-bold">Qualified Leads</p>
            <p className="text-3xl font-black mt-2 text-emerald-400">{summary.qualifiedLeads}</p>
          </div>
          <div className="glass-panel p-6 rounded-2xl border border-[var(--border)]">
            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest font-bold">Duration (ms)</p>
            <p className="text-3xl font-black mt-2 text-purple-400">{summary.processingDurationMs}</p>
          </div>
        </div>
      )}

      {activeTab === 'Timeline' && (
        <div className="glass-panel p-6 rounded-2xl border border-[var(--border)]">
          <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
            {timeline?.map((evt, idx) => (
              <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white/10 bg-gray-900 group-[.is-active]:bg-blue-600 text-slate-500 group-[.is-active]:text-blue-50 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] glass-panel p-4 rounded-xl border border-[var(--border)] shadow">
                  <div className="flex items-center justify-between mb-1">
                    <div className="font-bold text-white text-sm">{evt.eventName}</div>
                    <time className="font-mono text-[10px] text-gray-500">{new Date(evt.timestamp).toLocaleTimeString()}</time>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'Logs' && (
        <div className="glass-panel p-4 rounded-2xl border border-[var(--border)] bg-black/50 overflow-x-auto">
          <pre className="text-xs text-green-400 font-mono whitespace-pre-wrap">
            {logs?.join('\n') || 'No logs available.'}
          </pre>
        </div>
      )}

      {activeTab === 'Summary' && (
        <div className="glass-panel p-6 rounded-2xl border border-[var(--border)] space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-white/5 pb-2">Execution Metrics</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-sm">
              <span className="text-gray-400">Total Valid Records:</span> <span className="text-white font-bold">{summary?.companiesFound - summary?.invalidRecords}</span>
            </div>
            <div className="text-sm">
              <span className="text-gray-400">Duplicates Rejected:</span> <span className="text-white font-bold">{summary?.duplicates}</span>
            </div>
            <div className="text-sm">
              <span className="text-gray-400">Missing Websites:</span> <span className="text-white font-bold">{summary?.missingWebsites}</span>
            </div>
            <div className="text-sm">
              <span className="text-gray-400">Missing Emails:</span> <span className="text-white font-bold">{summary?.missingEmails}</span>
            </div>
            <div className="text-sm">
              <span className="text-gray-400">Missing Phones:</span> <span className="text-white font-bold">{summary?.missingPhones}</span>
            </div>
            <div className="text-sm">
              <span className="text-gray-400">Average Lead Score:</span> <span className="text-white font-bold">{summary?.averageLeadScore}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
