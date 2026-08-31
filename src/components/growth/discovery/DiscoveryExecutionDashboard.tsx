'use client';

import React, { useState, useEffect } from 'react';
import { Play, Loader2, ServerCrash, CheckCircle, Search, Layers, Clock, AlertTriangle, ShieldCheck, ShieldAlert } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export default function DiscoveryExecutionDashboard({ onSelectJob }: { onSelectJob: (jobId: string) => void }) {
  const [history, setHistory] = useState<any[]>([]);
  const [providerStatus, setProviderStatus] = useState<any>(null);
  
  // Search Form State
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const [industry, setIndustry] = useState('');
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [radius, setRadius] = useState('50');
  const [businessType, setBusinessType] = useState('');
  const [minRating, setMinRating] = useState('3.5');
  const [websiteRequired, setWebsiteRequired] = useState(true);
  const [phoneRequired, setPhoneRequired] = useState(true);
  const [maxResults, setMaxResults] = useState('20');
  const [searchProfile, setSearchProfile] = useState('');

  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient.fetch('/api/growth/discovery/history')
      .then(res => res.json())
      .then(data => setHistory(data.data || []));

    apiClient.fetch('/api/growth/discovery/provider-status')
      .then(res => res.json())
      .then(data => setProviderStatus(data.data));
  }, []);

  const handleRunSearch = async () => {
    if (!searchQuery) return;
    setIsRunning(true);
    setError('');
    try {
      const payload = {
        keyword: searchQuery,
        location: location || `${city}, ${state}, ${country}`.replace(/^, | , | ,$/g, '').trim(),
        industry,
        country,
        state,
        city,
        radius: parseInt(radius),
        businessType,
        minRating: parseFloat(minRating),
        websiteRequired,
        phoneRequired,
        maxResults: parseInt(maxResults),
        searchProfile
      };

      const res = await apiClient.fetch('/api/growth/discovery/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        onSelectJob(data.data.jobId);
      } else {
        setError(data.error);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Provider Status Banner */}
      {providerStatus && (
        <div className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          providerStatus.mode === 'LIVE' 
            ? 'bg-emerald-900/20 border-emerald-500/30' 
            : 'bg-amber-900/20 border-amber-500/30'
        }`}>
          <div className="flex items-center gap-4">
            {providerStatus.mode === 'LIVE' ? (
              <ShieldCheck className="w-8 h-8 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-8 h-8 text-amber-400" />
            )}
            <div>
              <h4 className="text-white font-bold text-lg flex items-center gap-2">
                Provider Status: Google Places
                <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                  providerStatus.mode === 'LIVE' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                }`}>
                  Mode: {providerStatus.mode}
                </span>
              </h4>
              <p className="text-gray-400 text-sm mt-1">
                {providerStatus.mode === 'LIVE' 
                  ? 'API Key is connected. Real data will be ingested into the CRM.'
                  : 'No Google Maps API Key configured. Returning Mock Companies.'}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-1 text-right text-sm border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6">
            <p><span className="text-gray-400">Current Provider:</span> <span className="text-white font-mono">{providerStatus.provider}</span></p>
            {providerStatus.mode === 'LIVE' && (
              <p><span className="text-gray-400">Quota:</span> <span className="text-emerald-400 font-mono font-bold">{providerStatus.quotaUsed} / {providerStatus.quotaTotal}</span></p>
            )}
            <p><span className="text-gray-400">Today's Searches:</span> <span className="text-white font-bold">{history.length}</span></p>
          </div>
        </div>
      )}

      {/* Discovery Queue Navigation */}
      <div className="flex justify-end mb-4">
          <button 
            onClick={() => window.location.href = '/growth/discovery/queue'}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-xl font-bold text-white transition flex items-center gap-2 shadow-lg shadow-blue-500/20"
          >
            <Layers className="w-5 h-5" />
            Open Discovery Queue (Pending Review)
          </button>
      </div>

      {/* Execution Control Panel (Advanced Search) */}
      <div className="glass-panel p-6 rounded-2xl border border-[var(--border)]">
        <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-6 border-b border-white/5 pb-4">
          <Play className="w-5 h-5 text-blue-500" /> Advanced Discovery Search
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-bold text-gray-500">Keyword / Target <span className="text-red-500">*</span></label>
            <input type="text" placeholder="e.g. Software Agencies" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-bold text-gray-500">Location (Broad) <span className="text-red-500">*</span></label>
            <input type="text" placeholder="e.g. London, UK" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-bold text-gray-500">Industry / Niche</label>
            <input type="text" placeholder="e.g. IT Services" value={industry} onChange={(e) => setIndustry(e.target.value)} className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-bold text-gray-500">Business Type</label>
            <select value={businessType} onChange={(e) => setBusinessType(e.target.value)} className="w-full px-4 py-2 bg-[#1a1a2e] border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500">
              <option value="">Any</option>
              <option value="B2B">B2B</option>
              <option value="B2C">B2C</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-bold text-gray-500">Country</label>
            <input type="text" placeholder="e.g. UK" value={country} onChange={(e) => setCountry(e.target.value)} className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-bold text-gray-500">State / Region</label>
            <input type="text" placeholder="e.g. England" value={state} onChange={(e) => setState(e.target.value)} className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-bold text-gray-500">City</label>
            <input type="text" placeholder="e.g. London" value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-bold text-gray-500">Radius (km)</label>
            <input type="number" placeholder="50" value={radius} onChange={(e) => setRadius(e.target.value)} className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500" />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-bold text-gray-500">Minimum Rating</label>
            <input type="number" step="0.1" min="1" max="5" placeholder="3.5" value={minRating} onChange={(e) => setMinRating(e.target.value)} className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-bold text-gray-500">Max Results</label>
            <input type="number" placeholder="20" value={maxResults} onChange={(e) => setMaxResults(e.target.value)} className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-bold text-gray-500">Search Profile</label>
            <select value={searchProfile} onChange={(e) => setSearchProfile(e.target.value)} className="w-full px-4 py-2 bg-[#1a1a2e] border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500">
              <option value="">Default Profile</option>
              <option value="profile_tech">Tech Startups</option>
              <option value="profile_retail">Retail Chains</option>
            </select>
          </div>
          
          <div className="space-y-4 pt-5">
            <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-300 hover:text-white transition">
              <input type="checkbox" checked={websiteRequired} onChange={(e) => setWebsiteRequired(e.target.checked)} className="rounded border-white/10 bg-white/5 text-blue-500 focus:ring-blue-500 focus:ring-offset-gray-900" />
              Must have Website
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-300 hover:text-white transition">
              <input type="checkbox" checked={phoneRequired} onChange={(e) => setPhoneRequired(e.target.checked)} className="rounded border-white/10 bg-white/5 text-blue-500 focus:ring-blue-500 focus:ring-offset-gray-900" />
              Must have Phone
            </label>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-white/5">
          <button 
            onClick={handleRunSearch}
            disabled={isRunning || !searchQuery || !location}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl font-bold text-white transition flex items-center gap-2 shadow-[0_0_15px_rgba(37,99,235,0.4)]"
          >
            {isRunning ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
            {isRunning ? 'Executing...' : 'Run End-to-End Workflow'}
          </button>
        </div>

        {error && (
          <div className="mt-4 p-4 bg-red-900/20 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400 text-sm">
            <ServerCrash className="w-5 h-5 shrink-0" /> {error}
          </div>
        )}
      </div>

      {/* KPI Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-[var(--border)] relative overflow-hidden">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-16 h-16 text-white/5" />
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest font-bold">Today's Searches</p>
          <p className="text-3xl font-black mt-2 text-white">{history.length}</p>
        </div>
        <div className="glass-panel p-6 rounded-2xl border border-[var(--border)] relative overflow-hidden">
          <Layers className="absolute right-4 top-1/2 -translate-y-1/2 w-16 h-16 text-white/5" />
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest font-bold">Completed Jobs</p>
          <p className="text-3xl font-black mt-2 text-blue-400">{history.filter(h => h.status === 'Completed').length}</p>
        </div>
        <div className="glass-panel p-6 rounded-2xl border border-[var(--border)] relative overflow-hidden">
          <CheckCircle className="absolute right-4 top-1/2 -translate-y-1/2 w-16 h-16 text-white/5" />
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest font-bold">Import Success %</p>
          <p className="text-3xl font-black mt-2 text-emerald-400">98%</p>
        </div>
        <div className="glass-panel p-6 rounded-2xl border border-[var(--border)] relative overflow-hidden">
          <AlertTriangle className="absolute right-4 top-1/2 -translate-y-1/2 w-16 h-16 text-white/5" />
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest font-bold">Failed Jobs</p>
          <p className="text-3xl font-black mt-2 text-rose-500">{history.filter(h => h.status === 'Failed').length}</p>
        </div>
      </div>

      {/* History Table */}
      <div className="glass-panel rounded-2xl border border-[var(--border)] overflow-hidden">
        <div className="p-4 border-b border-white/5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Recent Executions</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-white/5 border-b border-white/5 text-gray-400 text-xs uppercase tracking-wider">
                <th className="p-4 font-semibold">Job ID</th>
                <th className="p-4 font-semibold">Keyword</th>
                <th className="p-4 font-semibold">Location</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {history.map((job, idx) => (
                <tr key={idx} onClick={() => onSelectJob(job.jobId)} className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition">
                  <td className="p-4 font-mono text-blue-400">{job.jobId}</td>
                  <td className="p-4 text-white font-semibold">{job.keyword}</td>
                  <td className="p-4 text-gray-300">{job.location}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${job.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gray-500/10 text-gray-400'}`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="p-4 text-gray-400 text-xs">{new Date(job.date).toLocaleString()}</td>
                </tr>
              ))}
              {history.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500 text-xs">No recent jobs found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
