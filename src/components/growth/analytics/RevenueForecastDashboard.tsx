'use client';
import { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, Target, Zap, ChevronRight, Activity } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export function RevenueForecastDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient.fetch('/api/growth/analytics/forecast')
      .then(async res => {
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.error || 'Unable to load forecast data');
        setData(json.data);
        setLoading(false);
      })
      .catch(() => {
        setError('Forecast data is unavailable. Confirm that you are signed in and try again.');
        setLoading(false);
      });
  }, []);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Activity className="w-8 h-8 text-blue-500 animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return <div className="mx-auto mt-24 max-w-lg rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-center shadow-2xl"><Activity className="mx-auto h-8 w-8 text-blue-400" /><h1 className="mt-4 text-xl font-bold text-white">Your forecast is not ready</h1><p className="mt-2 text-sm leading-6 text-slate-400">{error || 'There is no forecast data for this workspace yet.'}</p><a href="/dashboard" className="mt-6 inline-flex rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-400">Open admin portal</a></div>;
  }

  const { metrics, topOpportunities } = data;

  return (
    <div className="space-y-8 text-left">
      <div className="mb-4">
        <h1 className="text-3xl font-black text-white">Revenue & Pipeline Forecast</h1>
        <p className="text-sm text-gray-400 font-mono mt-1">Executive Dashboard • Powered by AI Outreach</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-6 bg-white/5 border border-white/10 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-100 transition-opacity">
            <DollarSign className="w-12 h-12 text-emerald-400" />
          </div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Total Pipeline Value</p>
          <h3 className="text-3xl font-black text-white">{formatCurrency(metrics.pipelineValue)}</h3>
          <p className="text-sm text-emerald-400 font-bold mt-2 flex items-center gap-1">
            <TrendingUp className="w-4 h-4" /> +12.4% vs last month
          </p>
        </div>

        <div className="p-6 bg-white/5 border border-white/10 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-100 transition-opacity">
            <Target className="w-12 h-12 text-blue-400" />
          </div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Projected Revenue</p>
          <h3 className="text-3xl font-black text-white">{formatCurrency(metrics.projectedRevenue)}</h3>
          <p className="text-sm text-blue-400 font-bold mt-2">Expected Quarter Close</p>
        </div>

        <div className="p-6 bg-white/5 border border-white/10 rounded-2xl relative overflow-hidden group">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Active Opportunities</p>
          <h3 className="text-3xl font-black text-white">{metrics.activeOpportunities}</h3>
          <p className="text-sm text-gray-400 font-medium mt-2">Win Rate: <span className="text-white font-bold">{metrics.winRate}%</span></p>
        </div>

        <div className="p-6 bg-purple-900/20 border border-purple-500/20 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-100 transition-opacity">
            <Zap className="w-12 h-12 text-purple-400" />
          </div>
          <p className="text-xs font-bold text-purple-300 uppercase tracking-widest mb-1">AI Uplift Engine</p>
          <h3 className="text-3xl font-black text-purple-400">+{metrics.aiEngagementUplift}%</h3>
          <p className="text-sm text-purple-300 font-bold mt-2">Engagement Increase</p>
        </div>
      </div>

      {/* Main Charts & Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Simple Pipeline Funnel Visual */}
        <div className="lg:col-span-2 p-6 bg-white/5 border border-white/10 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-6">Pipeline Growth Trend</h3>
          <div className="h-64 flex items-end gap-2 border-b border-l border-white/10 p-4">
            {data.trendData && data.trendData.length > 0 ? (
              data.trendData.map((height: number, i: number) => (
                <div key={i} className="flex-1 bg-gradient-to-t from-blue-600/50 to-blue-400/80 rounded-t-sm hover:opacity-80 transition cursor-pointer relative group" style={{ height: `${height}%` }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-xs px-2 py-1 rounded hidden group-hover:block whitespace-nowrap">
                    Week {i + 1}
                  </div>
                </div>
              ))
            ) : (
              <div className="w-full flex items-center justify-center text-gray-600 text-sm h-full pb-4">
                No historical trend data available yet
              </div>
            )}
          </div>
        </div>

        {/* Top Opportunities List */}
        <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-4">Top Opportunities</h3>
          <div className="space-y-4">
            {topOpportunities.map((opp: any) => (
              <div key={opp.id} className="p-4 bg-black/40 border border-white/5 rounded-xl hover:bg-white/5 transition cursor-pointer flex justify-between items-center group">
                <div>
                  <h4 className="font-bold text-white group-hover:text-blue-400 transition">{opp.name}</h4>
                  <div className="flex gap-2 items-center mt-1">
                    <span className="px-2 py-0.5 bg-gray-800 text-gray-300 rounded text-[10px] uppercase font-bold">{opp.stage}</span>
                    <span className="text-xs text-purple-400 flex items-center gap-1"><Zap className="w-3 h-3"/> {opp.ai_score} AI</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-black text-emerald-400">{formatCurrency(opp.value)}</p>
                  <ChevronRight className="w-4 h-4 text-gray-500 inline-block opacity-0 group-hover:opacity-100 transition" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
