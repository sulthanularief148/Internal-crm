"use client";

import React, { useState, useEffect } from 'react';
import { Target, TrendingUp, AlertTriangle, Briefcase, ChevronRight, Activity, DollarSign } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export function ExecutiveAssessmentDashboard() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const isDark = theme === 'dark';

  useEffect(() => {
    apiClient.fetch('/api/growth/business-assessments')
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

  const { metrics, recentAssessments, topOpportunities } = data;

  const formatCurrency = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(1)}K`;
    return `$${val}`;
  };

  return (
    <div className={`space-y-6 transition-colors duration-500 ease-in-out p-6 rounded-3xl ${isDark ? 'bg-[#050505]' : 'bg-gray-50'}`}>
      
      {/* Theme Toggler Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className={`text-4xl font-black tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Executive Assessments
          </h1>
          <p className={`text-sm font-medium mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            C-Level Business Intelligence & ROI Modeling
          </p>
        </div>
        
        <button 
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          className={`px-4 py-2 rounded-full font-bold text-xs uppercase tracking-wider transition-all duration-300 ${
            isDark 
              ? 'bg-white/10 text-white hover:bg-white/20 hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]' 
              : 'bg-black/5 text-gray-800 hover:bg-black/10 hover:shadow-md'
          }`}
        >
          {isDark ? '☀ Light Mode' : '☾ Dark Mode'}
        </button>
      </div>

      {/* KPI Glass Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className={`p-6 rounded-2xl backdrop-blur-md border transition-all duration-500 hover:-translate-y-1 ${
          isDark 
            ? 'bg-gradient-to-br from-blue-900/40 to-blue-950/40 border-blue-800/30 shadow-[0_4px_30px_rgba(0,0,0,0.5)]' 
            : 'bg-white border-gray-200 shadow-xl'
        }`}>
          <div className="flex items-center gap-3 mb-4">
            <div className={`p-2 rounded-lg ${isDark ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
              <Activity className={`w-5 h-5 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
            </div>
            <h3 className={`font-bold text-xs uppercase tracking-widest ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Avg Digital Maturity</h3>
          </div>
          <p className={`text-4xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>{metrics.avgDigitalMaturity}<span className="text-lg text-gray-500">/100</span></p>
        </div>

        <div className={`p-6 rounded-2xl backdrop-blur-md border transition-all duration-500 hover:-translate-y-1 ${
          isDark 
            ? 'bg-gradient-to-br from-rose-900/40 to-rose-950/40 border-rose-800/30 shadow-[0_4px_30px_rgba(0,0,0,0.5)]' 
            : 'bg-white border-gray-200 shadow-xl'
        }`}>
          <div className="flex items-center gap-3 mb-4">
            <div className={`p-2 rounded-lg ${isDark ? 'bg-rose-500/20' : 'bg-rose-100'}`}>
              <AlertTriangle className={`w-5 h-5 ${isDark ? 'text-rose-400' : 'text-rose-600'}`} />
            </div>
            <h3 className={`font-bold text-xs uppercase tracking-widest ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Avg Business Risk</h3>
          </div>
          <p className={`text-4xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>{metrics.avgBusinessRisk}<span className="text-lg text-gray-500">/100</span></p>
        </div>

        <div className={`p-6 rounded-2xl backdrop-blur-md border transition-all duration-500 hover:-translate-y-1 ${
          isDark 
            ? 'bg-gradient-to-br from-emerald-900/40 to-emerald-950/40 border-emerald-800/30 shadow-[0_4px_30px_rgba(0,0,0,0.5)]' 
            : 'bg-white border-gray-200 shadow-xl'
        }`}>
          <div className="flex items-center gap-3 mb-4">
            <div className={`p-2 rounded-lg ${isDark ? 'bg-emerald-500/20' : 'bg-emerald-100'}`}>
              <DollarSign className={`w-5 h-5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
            </div>
            <h3 className={`font-bold text-xs uppercase tracking-widest ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Est. Pipeline ROI</h3>
          </div>
          <p className={`text-4xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>{formatCurrency(metrics.estPipelineROI)}</p>
        </div>

        <div className={`p-6 rounded-2xl backdrop-blur-md border transition-all duration-500 hover:-translate-y-1 ${
          isDark 
            ? 'bg-gradient-to-br from-indigo-900/40 to-indigo-950/40 border-indigo-800/30 shadow-[0_4px_30px_rgba(0,0,0,0.5)]' 
            : 'bg-white border-gray-200 shadow-xl'
        }`}>
          <div className="flex items-center gap-3 mb-4">
            <div className={`p-2 rounded-lg ${isDark ? 'bg-indigo-500/20' : 'bg-indigo-100'}`}>
              <Target className={`w-5 h-5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
            </div>
            <h3 className={`font-bold text-xs uppercase tracking-widest ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Pending Exec Reviews</h3>
          </div>
          <p className={`text-4xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>{metrics.pendingReviews}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <div className={`rounded-2xl p-6 border ${isDark ? 'bg-[#0f1115] border-white/5' : 'bg-white border-gray-200 shadow-lg'}`}>
           <h2 className={`text-xl font-bold mb-6 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
             <Briefcase className="w-5 h-5" /> Recent Executive Assessments
           </h2>
           <div className="space-y-4">
             {recentAssessments.length > 0 ? recentAssessments.map((assessment: any, idx: number) => (
               <div key={idx} className={`p-4 rounded-xl border flex items-center justify-between group cursor-pointer transition-colors ${
                 isDark ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
               }`}>
                 <div>
                   <h4 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{assessment.company || 'Unknown Company'}</h4>
                   <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Generated recently</p>
                 </div>
                 <ChevronRight className={`w-5 h-5 transition-transform group-hover:translate-x-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
               </div>
             )) : (
               <div className={`text-sm py-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>No assessments generated yet.</div>
             )}
           </div>
        </div>

        <div className={`rounded-2xl p-6 border ${isDark ? 'bg-[#0f1115] border-white/5' : 'bg-white border-gray-200 shadow-lg'}`}>
           <h2 className={`text-xl font-bold mb-6 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
             <TrendingUp className="w-5 h-5" /> Top Identified Growth Opportunities
           </h2>
           <div className="space-y-4">
             {topOpportunities.length > 0 ? topOpportunities.map((opp: any, idx: number) => (
               <div key={idx} className={`p-4 rounded-xl border flex items-center justify-between transition-colors ${
                 isDark ? 'bg-white/5 border-white/5' : 'bg-gray-50 border-gray-200'
               }`}>
                 <h4 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{opp.title}</h4>
                 <span className={`text-xs px-2 py-1 rounded-full font-bold ${
                   isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-700'
                 }`}>
                   {opp.impact}
                 </span>
               </div>
             )) : (
               <div className={`text-sm py-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>No opportunities tracked yet.</div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
}
