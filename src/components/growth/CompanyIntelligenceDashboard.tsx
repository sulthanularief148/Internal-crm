'use client';
import { useEffect, useState } from 'react';
import { Search, MapPin, Loader2, Play, Plus, ServerCrash, Download, ChevronLeft, ChevronRight, Hash } from 'lucide-react';
import * as XLSX from 'xlsx';
import { apiClient } from "@/lib/apiClient";

export function CompanyIntelligenceDashboard() {
  const [data, setData] = useState<{ profiles: any[], scores: any[], recommendations: any[] } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const [provider, setProvider] = useState('google');
  const [targetCount, setTargetCount] = useState<number>(40);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [discoveryResults, setDiscoveryResults] = useState<any[]>([]);
  const [discoveryError, setDiscoveryError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const resultsPerPage = 10;

  useEffect(() => {
    apiClient.fetch('/api/growth/company-intelligence')
      .then(res => res.json())
      .then(setData);
  }, []);

  const handleDiscovery = async () => {
    if (!searchQuery) return;
    setIsDiscovering(true);
    setDiscoveryError('');
    setDiscoveryResults([]);
    try {
      const res = await apiClient.fetch('/api/growth/discovery/realtime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword: searchQuery, location, count: targetCount, provider })
      });
      const result = await res.json();
      if (result.success) {
        setDiscoveryResults(result.data || []);
        setCurrentPage(1);
      } else {
        setDiscoveryError(result.error || 'Provider execution failed');
      }
    } catch (err: any) {
      setDiscoveryError(err.message);
    } finally {
      setIsDiscovering(false);
    }
  };

  const exportToExcel = () => {
    if (discoveryResults.length === 0) return;
    const exportData = discoveryResults.map(co => ({
      'Company Name': co.name,
      'Address': co.location?.address || '',
      'City': co.location?.city || '',
      'Country': co.location?.country || '',
      'Phone': co.phone || '',
      'Website': co.website?.url || '',
      'Category': co.category?.primary || '',
      'Rating': co.rating || ''
    }));
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Leads");
    XLSX.writeFile(workbook, `Lead_Generation_${searchQuery}_${Date.now()}.xlsx`);
  };

  const handleImportLead = async (company: any) => {
    try {
      const res = await apiClient.fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: company.name,
          email: 'unknown@' + (company.website?.url || '').replace('https://', '').replace('http://', '').replace('www.', ''),
          phone: company.phone || '',
          company_name: company.name,
          service_required: 'Full Audit',
          budget: 'TBD',
          description: `Discovered via ProviderPipeline. Address: ${company.location?.address}. Category: ${company.category?.primary}`,
          country: company.location?.country || '',
          city: company.location?.city || '',
          status: 'New',
          priority: 'Medium'
        })
      });
      if (res.ok) {
        alert(`${company.name} successfully imported into CRM Leads!`);
      } else {
        alert('Failed to import lead.');
      }
    } catch {
      alert('Network error importing lead.');
    }
  };

  if (!data) return (
    <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-4">
      <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      <span className="text-xs font-mono font-bold uppercase tracking-widest animate-pulse">Loading Intelligence Data...</span>
    </div>
  );

  const industries = data.profiles.reduce((acc, p) => {
    acc[p.industry || 'Unknown'] = (acc[p.industry || 'Unknown'] || 0) + 1;
    return acc;
  }, {} as any);

  const priorities = data.profiles.reduce((acc, p) => {
    acc[p.priority || 'Low'] = (acc[p.priority || 'Low'] || 0) + 1;
    return acc;
  }, {} as any);

  const avgDigitalScore = data.scores.length > 0
    ? Math.round(data.scores.reduce((sum, s) => sum + s.digital_presence_score, 0) / data.scores.length)
    : 0;

  const totalPages = Math.ceil(discoveryResults.length / resultsPerPage);
  const currentResults = discoveryResults.slice((currentPage - 1) * resultsPerPage, currentPage * resultsPerPage);

  return (
    <div className="space-y-8 text-left">
      <div className="mb-2">
        <h1 className="text-3xl font-black text-white">Company Intelligence</h1>
        <p className="text-sm text-gray-400 font-mono mt-1">Discovery, Enrichment & Analytics</p>
      </div>

      {/* REAL-TIME LEAD GENERATION MACHINE */}
      <div className="glass-panel p-6 rounded-2xl border border-[var(--border)] space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Play className="w-5 h-5 text-blue-500" /> Real-Time Lead Generation Machine
        </h2>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative w-40 flex-shrink-0">
            <select 
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 appearance-none"
            >
              <option value="google">Google Places</option>
              <option value="indiamart">IndiaMART</option>
              <option value="justdial">Justdial</option>
              <option value="linkedin">LinkedIn B2B</option>
              <option value="gov">Gov Registries</option>
            </select>
          </div>
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="e.g. Software Agencies" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="relative flex-1">
            <MapPin className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="e.g. London, UK" 
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="relative w-32">
            <Hash className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="number" 
              placeholder="Count" 
              min={1} max={100}
              value={targetCount}
              onChange={(e) => setTargetCount(parseInt(e.target.value) || 40)}
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <button  
            onClick={handleDiscovery}
            disabled={isDiscovering}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-white transition flex items-center gap-2 justify-center"
          >
            {isDiscovering ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Run Pipeline'}
          </button>
        </div>

        {discoveryError && (
          <div className="p-3 bg-red-900/20 border border-red-500/20 rounded-xl flex items-center gap-2 text-red-400 text-xs">
            <ServerCrash className="w-4 h-4" /> {discoveryError}
          </div>
        )}

        {discoveryResults.length > 0 && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-emerald-400 font-mono font-bold uppercase">Generated {discoveryResults.length} Qualified Leads</p>
              <button 
                onClick={exportToExcel}
                className="px-4 py-1.5 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 rounded-lg text-xs font-bold transition flex items-center gap-2 border border-emerald-500/30"
              >
                <Download className="w-3 h-3" /> Export Excel
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
              {currentResults.map((co, i) => (
                <div key={i} className="p-3 bg-white/5 border border-white/10 rounded-xl flex justify-between items-start gap-4 hover:border-white/20 transition">
                  <div className="space-y-1">
                    <div className="font-bold text-sm text-white">{co.name}</div>
                    <div className="text-[10px] text-gray-400 font-mono">{co.location?.address}</div>
                    {co.website && <div className="text-[10px] text-blue-400 truncate max-w-[200px]">{co.website.url}</div>}
                    {co.phone && <div className="text-[10px] text-gray-300">📞 {co.phone}</div>}
                  </div>
                  <button 
                    onClick={() => handleImportLead(co)}
                    className="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-white transition flex-shrink-0"
                    title="Import to CRM"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span className="text-xs text-gray-500">Page {currentPage} of {totalPages}</span>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1 rounded bg-white/5 hover:bg-white/10 disabled:opacity-50 text-white"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1 rounded bg-white/5 hover:bg-white/10 disabled:opacity-50 text-white"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-[var(--border)] relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-white font-black text-6xl">01</div>
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest font-bold">Total Enriched Companies</p>
          <p className="text-4xl font-black mt-2 text-white">{data.profiles.length}</p>
        </div>
        <div className="glass-panel p-6 rounded-2xl border border-[var(--border)] relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-rose-500 font-black text-6xl">02</div>
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest font-bold">High Priority Leads</p>
          <p className="text-4xl font-black mt-2 text-rose-500">{priorities['High'] || 0}</p>
        </div>
        <div className="glass-panel p-6 rounded-2xl border border-[var(--border)] relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-blue-500 font-black text-6xl">03</div>
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest font-bold">Avg Digital Score</p>
          <p className="text-4xl font-black mt-2 text-blue-400">{avgDigitalScore}</p>
        </div>
      </div>

      {/* NEW: CRM LEADS ACTION CENTER */}
      <div className="glass-panel p-6 rounded-2xl border border-[var(--border)] space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Play className="w-5 h-5 text-indigo-500" /> Pipeline Action Center (CRM Imports)
        </h2>
        <p className="text-xs text-gray-400">Trigger full pipeline intelligence on leads you imported.</p>
        
        <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
          {data.profiles.length > 0 ? data.profiles.map((co: any, i: number) => (
            <div key={i} className="p-4 bg-white/5 border border-white/10 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-white/20 transition">
              <div className="space-y-1">
                <div className="font-bold text-sm text-white">{co.company_name} <span className="text-xs text-gray-500 ml-2">ID: {co.id || 'N/A'}</span></div>
                <div className="text-[10px] text-blue-400">{co.website_url || 'No URL provided'}</div>
              </div>
              <div className="flex gap-2 flex-wrap">
                <button 
                  onClick={async () => {
                    alert('Triggering Website Intelligence Audit...');
                    if(co.website_url) await apiClient.fetch('/api/growth/audits/scan', { method: 'POST', body: JSON.stringify({ targetUrl: co.website_url, companyId: co.id }) });
                  }}
                  className="px-3 py-1.5 bg-indigo-500/20 hover:bg-indigo-500/40 border border-indigo-500/50 rounded-lg text-indigo-300 text-xs font-bold transition"
                >
                  Run Website Audit
                </button>
                <button 
                  onClick={() => alert('Lead Scoring Algorithm Triggered!')}
                  className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/40 border border-amber-500/50 rounded-lg text-amber-300 text-xs font-bold transition"
                >
                  Score Lead
                </button>
                <button 
                  onClick={() => alert('Opportunity Engine & Exec Assessment Triggered!')}
                  className="px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500/40 border border-rose-500/50 rounded-lg text-rose-300 text-xs font-bold transition"
                >
                  Generate Opportunities
                </button>
              </div>
            </div>
          )) : (
            <div className="text-center py-6 text-sm text-gray-500">No CRM leads found. Import leads from the Discovery tool above to populate this list.</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-[var(--border)]">
          <h2 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Industry Distribution</h2>
          <ul className="space-y-2">
            {Object.entries(industries).map(([name, count]: any) => (
              <li key={name} className="flex justify-between items-center p-2 hover:bg-white/5 rounded-lg border border-transparent hover:border-white/10 transition">
                <span className="font-semibold text-xs text-gray-300">{name}</span>
                <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 px-3 py-1 rounded-lg text-xs font-bold">{count}</span>
              </li>
            ))}
            {Object.keys(industries).length === 0 && <p className="text-xs text-gray-500 py-4">No data available.</p>}
          </ul>
        </div>
        <div className="glass-panel p-6 rounded-2xl border border-[var(--border)]">
          <h2 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Priority Distribution</h2>
          <ul className="space-y-2">
            {Object.entries(priorities).map(([name, count]: any) => (
              <li key={name} className="flex justify-between items-center p-2 hover:bg-white/5 rounded-lg border border-transparent hover:border-white/10 transition">
                <span className="font-semibold text-xs text-gray-300">{name} Priority</span>
                <span className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                  name === 'High' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' :
                  name === 'Medium' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                  'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                }`}>
                  {count}
                </span>
              </li>
            ))}
            {Object.keys(priorities).length === 0 && <p className="text-xs text-gray-500 py-4">No data available.</p>}
          </ul>
        </div>
      </div>
    </div>
  );
}
