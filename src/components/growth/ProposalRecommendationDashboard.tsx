"use client";

import React, { useState, useEffect } from 'react';
import { FileText, Briefcase, TrendingUp, CheckCircle, Target, Award, PlayCircle, Sparkles } from 'lucide-react';
import { Card } from '../ui/data-display/Card';
import { Badge } from '../ui/data-display/Badge';
import { apiClient } from "@/lib/apiClient";

export function ProposalRecommendationDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.fetch('/api/growth/recommendations/stats')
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

  if (loading || !data) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const { metrics, topServices, activePlaybooks } = data;

  return (
    <div className="space-y-8">
      {/* Header with glowing orb */}
      <div className="relative mb-8">
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-blue-500/20 blur-[100px] pointer-events-none"></div>
        <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">Proposal Recommendation Engine</h1>
        <p className="text-sm text-blue-400 font-mono mt-2 flex items-center gap-2">
          <Sparkles className="w-4 h-4" /> AI-Ready Configurable Proposal Generator
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Card 1 */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-900/30 to-black/60 border border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.1)] hover:border-blue-400/50 hover:shadow-[0_0_30px_rgba(59,130,246,0.2)] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 text-blue-500/10 group-hover:text-blue-500/20 transition-colors"><Briefcase className="w-32 h-32" /></div>
          <div className="flex items-center gap-3 mb-4 relative z-10">
            <div className="p-2 bg-blue-500/20 rounded-lg"><Briefcase className="w-5 h-5 text-blue-400" /></div>
            <h3 className="font-mono text-xs font-bold text-blue-300 uppercase tracking-widest">Top Package</h3>
          </div>
          <p className="text-2xl font-black text-white relative z-10 truncate">{metrics.topPackage || 'None'}</p>
          <p className="text-xs text-blue-400 mt-2 relative z-10 font-medium">Most recommended</p>
        </div>

        {/* Card 2 */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-900/30 to-black/60 border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.1)] hover:border-emerald-400/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.2)] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 text-emerald-500/10 group-hover:text-emerald-500/20 transition-colors"><TrendingUp className="w-32 h-32" /></div>
          <div className="flex items-center gap-3 mb-4 relative z-10">
            <div className="p-2 bg-emerald-500/20 rounded-lg"><TrendingUp className="w-5 h-5 text-emerald-400" /></div>
            <h3 className="font-mono text-xs font-bold text-emerald-300 uppercase tracking-widest">Avg ROI</h3>
          </div>
          <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-200 relative z-10">{metrics.avgROI}x</p>
          <p className="text-xs text-emerald-400 mt-2 relative z-10 font-medium">Based on estimated outcomes</p>
        </div>

        {/* Card 3 */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-purple-900/30 to-black/60 border border-purple-500/20 shadow-[0_0_20px_rgba(168,85,247,0.1)] hover:border-purple-400/50 hover:shadow-[0_0_30px_rgba(168,85,247,0.2)] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 text-purple-500/10 group-hover:text-purple-500/20 transition-colors"><CheckCircle className="w-32 h-32" /></div>
          <div className="flex items-center gap-3 mb-4 relative z-10">
            <div className="p-2 bg-purple-500/20 rounded-lg"><CheckCircle className="w-5 h-5 text-purple-400" /></div>
            <h3 className="font-mono text-xs font-bold text-purple-300 uppercase tracking-widest">Readiness</h3>
          </div>
          <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-purple-200 relative z-10">{metrics.readiness}%</p>
          <p className="text-xs text-purple-400 mt-2 relative z-10 font-medium">Ready for automated generation</p>
        </div>

        {/* Card 4 */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-900/30 to-black/60 border border-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.1)] hover:border-amber-400/50 hover:shadow-[0_0_30px_rgba(245,158,11,0.2)] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 text-amber-500/10 group-hover:text-amber-500/20 transition-colors"><Target className="w-32 h-32" /></div>
          <div className="flex items-center gap-3 mb-4 relative z-10">
            <div className="p-2 bg-amber-500/20 rounded-lg"><Target className="w-5 h-5 text-amber-400" /></div>
            <h3 className="font-mono text-xs font-bold text-amber-300 uppercase tracking-widest">Confidence</h3>
          </div>
          <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-200 relative z-10">{metrics.confidence}%</p>
          <p className="text-xs text-amber-400 mt-2 relative z-10 font-medium">Across all intelligence engines</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-6 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-md">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg"><Award className="w-5 h-5 text-white" /></div>
            Top Recommended Services
          </h3>
          <div className="space-y-3">
            {topServices.length > 0 ? topServices.map((service: string, idx: number) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 hover:border-blue-500/30 transition-all cursor-pointer group">
                <span className="text-sm font-bold text-gray-300 group-hover:text-white transition-colors">{service}</span>
                <span className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-black border border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]">High Demand</span>
              </div>
            )) : (
              <div className="text-sm text-gray-500 py-4 text-center">No service recommendations yet.</div>
            )}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-md">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg"><PlayCircle className="w-5 h-5 text-white" /></div>
            Active Industry Playbooks
          </h3>
          <div className="space-y-3">
            {activePlaybooks.length > 0 ? activePlaybooks.map((playbook: string, idx: number) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 hover:border-emerald-500/30 transition-all cursor-pointer group">
                <span className="text-sm font-bold text-gray-300 group-hover:text-white transition-colors">{playbook}</span>
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-black border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]">Active</span>
              </div>
            )) : (
              <div className="text-sm text-gray-500 py-4 text-center">No active playbooks found.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
