"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area,
  BarChart, Bar,
  LineChart, Line,
  PieChart, Pie, Cell,
  RadialBarChart, RadialBar,
  ComposedChart,
  XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend, ResponsiveContainer,
} from 'recharts';
import {
  Users, Target, Folder, BookOpen,
  Mail, Globe, AlertTriangle,
  DollarSign, CheckCircle, Clock,
  Loader2, RefreshCw, Eye, TrendingUp
} from 'lucide-react';

interface OverviewDashboardProps {
  currentUser: any;
  leads: any[];
}

const GLASS = 'bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[28px] shadow-[0_0_30px_rgba(0,0,0,0.2)]';
const TT = {
  backgroundColor: 'rgba(10,10,20,0.95)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '12px',
  color: '#fff',
  fontSize: '12px',
};
const C = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4'];

const fmt = (n: number) =>
  n >= 1_000_000 ? `₹${(n / 1_000_000).toFixed(1)}M`
  : n >= 1_000 ? `₹${(n / 1_000).toFixed(1)}K`
  : `₹${n}`;

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 90 } },
};
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

type Period = 'day' | 'week' | 'month';

export default function OverviewDashboard({ currentUser, leads }: OverviewDashboardProps) {
  const [summary, setSummary] = useState<any>(null);
  const [ga, setGa] = useState<any>(null);
  const [realtimeViewers, setRealtimeViewers] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [gaLoading, setGaLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<Period>('week');
  const realtimeRef = useRef<NodeJS.Timeout | null>(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('crm_token') || '' : '';

  // ── Single consolidated load: summary + realtime in parallel ─────────────
  const loadAll = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const [summaryRes, realtimeRes] = await Promise.all([
        fetch('/api/dashboard/summary', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/analytics/realtime').catch(() => null),
      ]);

      if (!summaryRes.ok) throw new Error(`Dashboard API error: ${summaryRes.status}`);
      const summaryJson = await summaryRes.json();
      setSummary(summaryJson);

      if (realtimeRes?.ok) {
        const rt = await realtimeRes.json();
        setRealtimeViewers(rt.activeUsers ?? null);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // ── GA4 Historical: load per period change ────────────────────────────────
  const loadGa = useCallback(async (p: Period) => {
    setGaLoading(true);
    try {
      const res = await fetch(`/api/analytics/historical?period=${p}`);
      const json = await res.json();
      setGa(json.success ? json : null);
    } catch {
      setGa(null);
    } finally {
      setGaLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();

    // GA4 Realtime: poll every 30s (not 10s — avoids hammering)
    realtimeRef.current = setInterval(async () => {
      try {
        const res = await fetch('/api/analytics/realtime');
        if (res.ok) {
          const json = await res.json();
          setRealtimeViewers(json.activeUsers ?? null);
        }
      } catch {}
    }, 30_000);

    return () => { if (realtimeRef.current) clearInterval(realtimeRef.current); };
  }, [loadAll]);

  useEffect(() => { loadGa(period); }, [period, loadGa]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-80 gap-4 text-gray-400">
      <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
      <p className="text-sm font-mono uppercase tracking-widest animate-pulse">Loading live data...</p>
    </div>
  );

  if (error) return (
    <div className={`${GLASS} p-8 flex items-center gap-4 text-amber-400`}>
      <AlertTriangle className="w-6 h-6 shrink-0" />
      <div>
        <p className="font-bold">Dashboard load failed</p>
        <p className="text-xs text-gray-400 mt-1">{error}</p>
        <button onClick={loadAll} className="mt-3 text-xs underline text-blue-400">Retry</button>
      </div>
    </div>
  );

  const kpis = summary?.kpis ?? {};
  const { timelineData = [], leadStatusBreakdown = [], projectStatusBreakdown = [], topBlogs = [] } = summary?.charts ?? {};
  const gaData = ga?.data;
  const totals = ga?.totals ?? {};

  // ── ROW 1 KPIs ─────────────────────────────────────────────────────────────
  const row1 = [
    { label: 'Total Revenue',    value: fmt(kpis.totalRevenue || 0),      icon: DollarSign, color: 'text-emerald-400', glow: '#10b981' },
    { label: 'Outstanding',      value: fmt(kpis.outstandingRevenue || 0), icon: Clock,      color: 'text-amber-400',  glow: '#f59e0b' },
    { label: 'Active Leads',     value: kpis.totalLeads ?? leads?.length ?? 0, icon: Users,  color: 'text-blue-400',   glow: '#3b82f6' },
    { label: 'Win Rate',         value: `${kpis.conversionRate || 0}%`,   icon: Target,     color: 'text-purple-400', glow: '#8b5cf6' },
  ];
  const row2 = [
    { label: 'Projects',         value: `${kpis.activeProjects || 0} / ${kpis.totalProjects || 0}`, icon: Folder,   color: 'text-pink-400',   glow: '#ec4899' },
    { label: 'Blog Views',       value: kpis.totalBlogViews ?? 0,         icon: Eye,        color: 'text-indigo-400', glow: '#6366f1' },
    { label: 'Subscribers',      value: kpis.totalSubscribers ?? 0,       icon: Mail,       color: 'text-teal-400',   glow: '#14b8a6' },
    { label: 'Live on Site',     value: realtimeViewers !== null ? realtimeViewers : '—', icon: Globe, color: 'text-rose-400', glow: '#f43f5e', live: true },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6 w-full">

      {/* ── HEADER ── */}
      <motion.div variants={item} className={`${GLASS} p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Command Centre</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Welcome, <span className="text-white font-bold">{currentUser?.name}</span> · Live enterprise data
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
            <CheckCircle className="w-3.5 h-3.5" /> All Systems Online
          </span>
          {realtimeViewers !== null && (
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
              {realtimeViewers} Live
            </span>
          )}
          <button onClick={loadAll} title="Refresh" className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white transition">
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.div>

      {/* ── KPI ROW 1 ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {row1.map((k, i) => (
          <motion.div key={i} variants={item} className={`${GLASS} p-5 flex items-center gap-4 group hover:bg-white/8 transition-all`}
            style={{ boxShadow: `0 0 0 0 ${k.glow}00` }}>
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: `${k.glow}20`, border: `1px solid ${k.glow}40` }}>
              <k.icon className={`w-5 h-5 ${k.color}`} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 truncate">{k.label}</p>
              <p className={`text-2xl font-black ${k.color} mt-0.5 tracking-tight`}>{k.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── KPI ROW 2 ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {row2.map((k, i) => (
          <motion.div key={i} variants={item} className={`${GLASS} p-5 flex items-center gap-4 relative group hover:bg-white/8 transition-all`}>
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: `${k.glow}20`, border: `1px solid ${k.glow}40` }}>
              <k.icon className={`w-5 h-5 ${k.color}`} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 truncate">{k.label}</p>
              <p className={`text-2xl font-black ${k.color} mt-0.5 tracking-tight`}>{k.value}</p>
            </div>
            {(k as any).live && <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-rose-400 animate-pulse" />}
          </motion.div>
        ))}
      </div>

      {/* ── ROW: Revenue+Leads Composed + Lead Donut ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <motion.div variants={item} className={`${GLASS} p-7 xl:col-span-2`}>
          <div className="flex justify-between items-center mb-5">
            <div>
              <h3 className="text-lg font-black text-white">Revenue vs Leads</h3>
              <p className="text-xs text-gray-400 mt-0.5">Last 6 months · real DB data</p>
            </div>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={timelineData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="month" stroke="#4b5563" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis yAxisId="l" stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <YAxis yAxisId="r" orientation="right" stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={TT} />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: 12, fontSize: 11 }} />
                <Area yAxisId="l" type="monotone" dataKey="revenue" fill="url(#gRev)" stroke="#10b981" strokeWidth={2.5} name="Revenue (₹)" />
                <Bar yAxisId="r" dataKey="leads" fill="#3b82f6" radius={[4,4,0,0]} barSize={16} name="Leads" fillOpacity={0.85} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div variants={item} className={`${GLASS} p-7 flex flex-col`}>
          <h3 className="text-lg font-black text-white mb-0.5">Lead Pipeline</h3>
          <p className="text-xs text-gray-400 mb-4">Status breakdown</p>
          {leadStatusBreakdown.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-gray-500 text-xs">No lead data yet</div>
          ) : (
            <div className="h-[240px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={leadStatusBreakdown} cx="50%" cy="44%" innerRadius={62} outerRadius={90} dataKey="value" paddingAngle={4} strokeWidth={0} cornerRadius={5}>
                    {leadStatusBreakdown.map((_: any, i: number) => <Cell key={i} fill={C[i % C.length]} />)}
                  </Pie>
                  <RechartsTooltip contentStyle={TT} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
              {/* Centered label inside donut */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
                <span className="text-3xl font-black text-white leading-none">{kpis.totalLeads || 0}</span>
                <span className="text-[10px] text-gray-400 font-mono uppercase tracking-widest mt-1">TOTAL</span>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* ── ROW: Website Traffic (GA4) with Period Tabs ── */}
      <motion.div variants={item} className={`${GLASS} p-7`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-lg font-black text-white">Website Traffic</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Google Analytics 4 · real visitors
              {!ga?.success && <span className="ml-2 text-amber-400">(GA4 not configured)</span>}
            </p>
          </div>
          <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
            {(['day', 'week', 'month'] as Period[]).map(p => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${period === p ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}>
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Totals row */}
        {ga?.success && (
          <div className="grid grid-cols-3 gap-4 mb-5">
            {[
              { label: 'Visitors', value: totals.totalVisitors ?? 0, color: 'text-blue-400' },
              { label: 'Sessions', value: totals.totalSessions ?? 0, color: 'text-purple-400' },
              { label: 'Page Views', value: totals.totalPageviews ?? 0, color: 'text-emerald-400' },
            ].map((s, i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-4 border border-white/5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">{s.label}</p>
                <p className={`text-2xl font-black ${s.color} mt-1`}>{s.value.toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}

        <div className="h-[240px]">
          {gaLoading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
            </div>
          ) : !ga?.success || !gaData?.trafficData?.length ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-500 gap-2">
              <Globe className="w-8 h-8 opacity-30" />
              <p className="text-sm">GA4 not connected — add <code className="text-xs bg-white/10 px-1 rounded">GA4_PROPERTY_ID</code> to .env</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={gaData.trafficData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="gVis" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gSes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="name" stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={TT} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="visitors" fill="url(#gVis)" stroke="#3b82f6" strokeWidth={2.5} name="Visitors" dot={false} />
                <Area type="monotone" dataKey="sessions" fill="url(#gSes)" stroke="#8b5cf6" strokeWidth={2} name="Sessions" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </motion.div>

      {/* ── ROW: Projects Bar + Lead Line + Gauge ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <motion.div variants={item} className={`${GLASS} p-7`}>
          <h3 className="text-lg font-black text-white mb-0.5">Projects</h3>
          <p className="text-xs text-gray-400 mb-5">Status breakdown</p>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectStatusBreakdown} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="name" stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                <RechartsTooltip contentStyle={TT} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="value" radius={[6,6,0,0]} barSize={28} name="Projects">
                  {projectStatusBreakdown.map((_: any, i: number) => <Cell key={i} fill={C[i % C.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div variants={item} className={`${GLASS} p-7`}>
          <h3 className="text-lg font-black text-white mb-0.5">Lead Trend</h3>
          <p className="text-xs text-gray-400 mb-5">Monthly new leads</p>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timelineData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="month" stroke="#4b5563" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#4b5563" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <RechartsTooltip contentStyle={TT} />
                <Line type="monotone" dataKey="leads" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 7 }} name="Leads" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div variants={item} className={`${GLASS} p-7 flex flex-col`}>
          <h3 className="text-lg font-black text-white mb-0.5">Win Rate Gauge</h3>
          <p className="text-xs text-gray-400 mb-2">Won leads / Total leads</p>
          <div className="h-[200px] relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="62%" innerRadius="60%" outerRadius="90%" startAngle={180} endAngle={0}
                data={[{ value: kpis.conversionRate || 0, fill: '#8b5cf6' }]}>
                <RadialBar dataKey="value" cornerRadius={8} background={{ fill: 'rgba(255,255,255,0.05)' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center" style={{ bottom: '14%' }}>
              <span className="text-4xl font-black text-white">{kpis.conversionRate || 0}%</span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 mt-0.5">Win Rate</span>
            </div>
          </div>
          <div className="flex justify-between text-[10px] text-gray-500 font-mono px-2">
            <span>0%</span><span>100%</span>
          </div>
        </motion.div>
      </div>

      {/* ── ROW: Blog Analytics + Device Breakdown + Top Pages ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Blog analytics */}
        <motion.div variants={item} className={`${GLASS} p-7`}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-black text-white">Blog Analytics</h3>
              <p className="text-xs text-gray-400 mt-0.5">{kpis.publishedBlogs || 0} published · {kpis.totalBlogViews || 0} total views</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-white/5 border border-white/10 px-3 py-1 rounded-lg text-gray-300 font-bold">{kpis.totalBlogs || 0} posts</span>
            </div>
          </div>
          {topBlogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-gray-500 gap-2">
              <BookOpen className="w-8 h-8 opacity-30" />
              <p className="text-xs">No blog posts yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {topBlogs.map((b: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/8 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-[10px] font-black text-gray-500 w-5 text-center">{i + 1}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{b.title}</p>
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${b.status?.toLowerCase() === 'published' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                        {b.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-blue-400 shrink-0">
                    <Eye className="w-3 h-3" />
                    <span className="text-xs font-black">{b.views}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Device breakdown */}
        <motion.div variants={item} className={`${GLASS} p-7 flex flex-col`}>
          <h3 className="text-lg font-black text-white mb-0.5">Device Breakdown</h3>
          <p className="text-xs text-gray-400 mb-4">GA4 · {period} sessions</p>
          {!ga?.success || !gaData?.deviceData?.length ? (
            <div className="flex-1 flex items-center justify-center text-gray-500 text-xs">GA4 not connected</div>
          ) : (
            <div className="h-[200px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={gaData.deviceData} cx="50%" cy="44%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={4} strokeWidth={0} cornerRadius={5}>
                    {gaData.deviceData.map((_: any, i: number) => <Cell key={i} fill={C[i % C.length]} />)}
                  </Pie>
                  <RechartsTooltip contentStyle={TT} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </motion.div>

        {/* Top pages */}
        <motion.div variants={item} className={`${GLASS} p-7`}>
          <h3 className="text-lg font-black text-white mb-0.5">Top Pages</h3>
          <p className="text-xs text-gray-400 mb-4">GA4 · {period} page views</p>
          {!ga?.success || !gaData?.topPages?.length ? (
            <div className="flex flex-col items-center justify-center h-40 text-gray-500 gap-2">
              <TrendingUp className="w-8 h-8 opacity-30" />
              <p className="text-xs">GA4 not connected</p>
            </div>
          ) : (
            <div className="space-y-2">
              {gaData.topPages.map((p: any, i: number) => {
                const maxViews = gaData.topPages[0]?.views || 1;
                const pct = Math.round((p.views / maxViews) * 100);
                return (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-300 truncate max-w-[200px]">{p.path}</span>
                      <span className="text-white font-bold ml-2 shrink-0">{p.views.toLocaleString()}</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: C[i % C.length] }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>

      {/* ── HEATMAP: Lead volume ── */}
      {timelineData.length > 0 && (
        <motion.div variants={item} className={`${GLASS} p-7`}>
          <h3 className="text-lg font-black text-white mb-1">Lead Activity Heatmap</h3>
          <p className="text-xs text-gray-400 mb-6">Monthly lead volume · last 6 months</p>
          <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${timelineData.length}, 1fr)` }}>
            {(() => {
              const max = Math.max(...timelineData.map((d: any) => d.leads || 0), 1);
              return timelineData.map((d: any, i: number) => {
                const pct = (d.leads || 0) / max;
                return (
                  <div key={i} className="flex flex-col items-center gap-2">
                    <div className="w-full rounded-2xl flex items-center justify-center font-black text-white text-base transition-all"
                      style={{
                        height: 72,
                        background: `rgba(139,92,246,${0.08 + pct * 0.85})`,
                        border: `1px solid rgba(139,92,246,${0.2 + pct * 0.5})`,
                        boxShadow: pct > 0.5 ? `0 0 20px rgba(139,92,246,${pct * 0.4})` : 'none',
                      }}>
                      {d.leads || 0}
                    </div>
                    <span className="text-[10px] text-gray-400 font-mono">{d.month}</span>
                  </div>
                );
              });
            })()}
          </div>
          <div className="flex items-center gap-3 mt-4">
            <span className="text-[10px] text-gray-500 font-mono">Low</span>
            <div className="flex-1 h-1.5 rounded-full" style={{ background: 'linear-gradient(to right, rgba(139,92,246,0.08), rgba(139,92,246,1))' }} />
            <span className="text-[10px] text-gray-500 font-mono">High</span>
          </div>
        </motion.div>
      )}

      {/* ── FOOTER STATS ── */}
      <motion.div variants={item} className={`${GLASS} p-5`}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 divide-x divide-white/5">
          {[
            { label: 'Verified Subscribers', value: `${kpis.verifiedSubscribers || 0} / ${kpis.totalSubscribers || 0}`, color: 'text-teal-400' },
            { label: 'Active Projects',       value: `${kpis.activeProjects || 0} / ${kpis.totalProjects || 0}`,       color: 'text-pink-400' },
            { label: 'Blogs Published',       value: `${kpis.publishedBlogs || 0} posts`,                             color: 'text-indigo-400' },
            { label: 'GA4 Live Viewers',      value: realtimeViewers !== null ? `${realtimeViewers} now` : 'Connecting…', color: 'text-rose-400' },
          ].map((s, i) => (
            <div key={i} className="pl-4 first:pl-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">{s.label}</p>
              <p className={`text-xl font-black ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>
      </motion.div>

    </motion.div>
  );
}
