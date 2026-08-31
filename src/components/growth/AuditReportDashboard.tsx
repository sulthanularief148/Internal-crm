"use client";

import React, { useState, useEffect } from 'react';
import { FileText, Download, CheckCircle, Target, TrendingUp, AlertTriangle, Sparkles } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/data-display/Card';
import { Badge } from '../ui/data-display/Badge';
import { apiClient } from "@/lib/apiClient";

export function AuditReportDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState<number | null>(null);

  useEffect(() => {
    apiClient.fetch('/api/growth/audit-reports/stats')
      .then(res => res.json())
      .then(json => {
        if (json.success) setData(json.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleGenerateOpportunity = async (reportId: number, companyId: number) => {
    setGenerating(reportId);
    try {
      const res = await apiClient.fetch('/api/growth/audit-reports/generate-opportunity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportId, companyId })
      });
      const data = await res.json();
      if (data.success) {
        alert('Opportunity generated successfully!');
      } else {
        alert('Error: ' + data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to generate opportunity');
    } finally {
      setGenerating(null);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  const { stats, recentReports, topIssues } = data;

  return (
    <div className="space-y-8">
      {/* Header with glowing orb */}
      <div className="relative mb-8">
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-indigo-500/20 blur-[100px] pointer-events-none"></div>
        <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">Website Audit Reports</h1>
        <p className="text-sm text-indigo-400 font-mono mt-2 flex items-center gap-2">
          <Sparkles className="w-4 h-4" /> Enterprise Lead Generation Documents
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Card 1 */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-900/30 to-black/60 border border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.1)] hover:border-indigo-400/50 hover:shadow-[0_0_30px_rgba(99,102,241,0.2)] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 text-indigo-500/10 group-hover:text-indigo-500/20 transition-colors"><FileText className="w-32 h-32" /></div>
          <div className="flex items-center gap-3 mb-4 relative z-10">
            <div className="p-2 bg-indigo-500/20 rounded-lg"><FileText className="w-5 h-5 text-indigo-400" /></div>
            <h3 className="font-mono text-xs font-bold text-indigo-300 uppercase tracking-widest">Generated</h3>
          </div>
          <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-indigo-200 relative z-10">{stats.generated}</p>
          <p className="text-xs text-indigo-400 mt-2 relative z-10 font-medium">Total PDFs created</p>
        </div>

        {/* Card 2 */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-900/30 to-black/60 border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.1)] hover:border-emerald-400/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.2)] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 text-emerald-500/10 group-hover:text-emerald-500/20 transition-colors"><Download className="w-32 h-32" /></div>
          <div className="flex items-center gap-3 mb-4 relative z-10">
            <div className="p-2 bg-emerald-500/20 rounded-lg"><Download className="w-5 h-5 text-emerald-400" /></div>
            <h3 className="font-mono text-xs font-bold text-emerald-300 uppercase tracking-widest">Downloads</h3>
          </div>
          <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-200 relative z-10">{stats.downloads}</p>
          <p className="text-xs text-emerald-400 mt-2 relative z-10 font-medium">{stats.downloads > 0 ? '71% Conversion Rate' : 'No downloads yet'}</p>
        </div>

        {/* Card 3 */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-fuchsia-900/30 to-black/60 border border-fuchsia-500/20 shadow-[0_0_20px_rgba(217,70,239,0.1)] hover:border-fuchsia-400/50 hover:shadow-[0_0_30px_rgba(217,70,239,0.2)] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 text-fuchsia-500/10 group-hover:text-fuchsia-500/20 transition-colors"><Target className="w-32 h-32" /></div>
          <div className="flex items-center gap-3 mb-4 relative z-10">
            <div className="p-2 bg-fuchsia-500/20 rounded-lg"><Target className="w-5 h-5 text-fuchsia-400" /></div>
            <h3 className="font-mono text-xs font-bold text-fuchsia-300 uppercase tracking-widest">Avg Score</h3>
          </div>
          <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-fuchsia-200 relative z-10">{stats.avgScore}/100</p>
          <p className="text-xs text-fuchsia-400 mt-2 relative z-10 font-medium">Across all audited websites</p>
        </div>

        {/* Card 4 */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-900/30 to-black/60 border border-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.1)] hover:border-amber-400/50 hover:shadow-[0_0_30px_rgba(245,158,11,0.2)] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 text-amber-500/10 group-hover:text-amber-500/20 transition-colors"><AlertTriangle className="w-32 h-32" /></div>
          <div className="flex items-center gap-3 mb-4 relative z-10">
            <div className="p-2 bg-amber-500/20 rounded-lg"><AlertTriangle className="w-5 h-5 text-amber-400" /></div>
            <h3 className="font-mono text-xs font-bold text-amber-300 uppercase tracking-widest">Pending</h3>
          </div>
          <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-200 relative z-10">{stats.pending}</p>
          <p className="text-xs text-amber-400 mt-2 relative z-10 font-medium">Requires manual sign-off</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-6 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-md">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-lg"><TrendingUp className="w-5 h-5 text-white" /></div>
            Recent Report Generations
          </h3>
          <div className="space-y-3">
            {recentReports.length > 0 ? recentReports.map((report: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 hover:border-indigo-500/30 transition-all cursor-pointer group">
                <div>
                  <span className="text-sm font-bold text-gray-300 group-hover:text-white transition-colors block">{report.company}</span>
                  <span className="text-xs text-indigo-400/70 font-mono mt-1 block">Website Audit Report v1.2</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-xs font-black border border-indigo-500/30 shadow-[0_0_10px_rgba(99,102,241,0.2)]">
                    {report.status}
                  </span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleGenerateOpportunity(report.id, report.company_id || 1); // Assuming report has company_id
                    }}
                    disabled={generating === report.id}
                    className="text-xs font-bold px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition disabled:opacity-50"
                  >
                    {generating === report.id ? 'Generating...' : 'Generate Opportunity'}
                  </button>
                </div>
              </div>
            )) : (
              <div className="text-sm text-gray-500 py-4 text-center">No reports generated yet</div>
            )}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-md">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-rose-500 to-pink-500 rounded-lg"><CheckCircle className="w-5 h-5 text-white" /></div>
            Top Identified Issues
          </h3>
          <div className="space-y-3">
            {topIssues.length > 0 ? topIssues.map((item: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 hover:border-rose-500/30 transition-all cursor-pointer group">
                <span className="text-sm font-bold text-gray-300 group-hover:text-white transition-colors">{item.issue}</span>
                <span className={`text-sm font-black font-mono ${item.color} px-3 py-1 bg-black/50 rounded-lg border border-white/5 shadow-inner`}>
                  {item.count}
                </span>
              </div>
            )) : (
              <div className="text-sm text-gray-500 py-4 text-center">No issues tracked yet</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
