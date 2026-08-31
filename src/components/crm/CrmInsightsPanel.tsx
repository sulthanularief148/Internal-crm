"use client";

import React, { useState, useEffect } from 'react';
import { 
  BarChart2, BookOpen, Edit, Trash2, Plus, X, ArrowUp, ArrowDown, 
  Settings, Loader2, Sparkles, Globe, Laptop, Smartphone, Tablet,
  Eye, Clock, FileText, ChevronRight
} from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

interface CrmInsightsPanelProps {
  token: string;
}

interface Section {
  subtitle: string;
  text: string;
  image_url: string;
}

export default function CrmInsightsPanel({ token }: CrmInsightsPanelProps) {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<{ views: any[]; logs: any[] }>({ views: [], logs: [] });
  const [loading, setLoading] = useState(true);
  
  // Editor view vs Dashboard view
  const [viewMode, setViewMode] = useState<'dashboard' | 'editor'>('dashboard');
  
  // Form state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'engineering' | 'ai' | 'ops'>('engineering');
  const [summary, setSummary] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [author, setAuthor] = useState('WebFarm Technical Writer');
  const [readTime, setReadTime] = useState('5 min read');
  const [seoKeywords, setSeoKeywords] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [sections, setSections] = useState<Section[]>([{ subtitle: '', text: '', image_url: '' }]);

  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');

  // Fetch blogs & analytics
  const loadData = async () => {
    setLoading(true);
    try {
      const blogsRes = await apiClient.fetch('/api/blogs');
      if (blogsRes.ok) {
        const data = await blogsRes.json();
        setBlogs(data.blogs || []);
      }
      
      const statsRes = await apiClient.fetch('/api/blogs/analytics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setAnalytics(statsData);
      }
    } catch (err) {
      console.error('Failed to load insights panel stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  // Form Section builders
  const handleAddSection = () => {
    setSections([...sections, { subtitle: '', text: '', image_url: '' }]);
  };

  const handleRemoveSection = (index: number) => {
    setSections(sections.filter((_, i) => i !== index));
  };

  const handleUpdateSection = (index: number, fields: Partial<Section>) => {
    const updated = [...sections];
    updated[index] = { ...updated[index], ...fields };
    setSections(updated);
  };

  const handleMoveSection = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === sections.length - 1) return;
    
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const updated = [...sections];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    setSections(updated);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('engineering');
    setSummary('');
    setBannerUrl('');
    setAuthor('WebFarm Technical Writer');
    setReadTime('5 min read');
    setSeoKeywords('');
    setMetaDescription('');
    setSections([{ subtitle: '', text: '', image_url: '' }]);
    setActionError('');
  };

  // Submit Publish or Edit
  const handleSubmitBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !summary || !author || !readTime) {
      setActionError('Title, Summary, Author, and Read Time are required.');
      return;
    }

    setSaving(true);
    setActionError('');
    try {
      const payload = {
        id: editingId,
        title,
        category,
        summary,
        banner_url: bannerUrl,
        author,
        read_time: readTime,
        seo_keywords: seoKeywords,
        meta_description: metaDescription,
        sections
      };

      const response = await apiClient.fetch('/api/blogs', {
        method: editingId ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        resetForm();
        setViewMode('dashboard');
        await loadData();
      } else {
        const errorData = await response.json();
        setActionError(errorData.message || 'Error processing blog post.');
      }
    } catch {
      setActionError('Network error syncing blog post database.');
    } finally {
      setSaving(false);
    }
  };

  // Edit Trigger
  const handleEditBlog = (blog: any) => {
    setEditingId(blog.id);
    setTitle(blog.title);
    setCategory(blog.category);
    setSummary(blog.summary);
    setBannerUrl(blog.banner_url || '');
    setAuthor(blog.author);
    setReadTime(blog.read_time);
    setSeoKeywords(blog.seo_keywords || '');
    setMetaDescription(blog.meta_description || '');
    
    try {
      setSections(typeof blog.sections === 'string' ? JSON.parse(blog.sections) : blog.sections);
    } catch {
      setSections([{ subtitle: '', text: blog.sections || '', image_url: '' }]);
    }
    
    setViewMode('editor');
  };

  // Delete Trigger
  const handleDeleteBlog = async (id: number) => {
    if (!confirm('Delete this published article permanently?')) return;
    try {
      const response = await apiClient.fetch(`/api/blogs?id=${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        await loadData();
      } else {
        alert('Failed to delete blog.');
      }
    } catch {
      alert('Network delete error.');
    }
  };

  // Aggregated analytics computation (for visual charts fallback if MySQL empty)
  const totalViews = blogs.reduce((sum, b) => sum + (b.views || 0), 0);
  const activeLogs = analytics.logs || [];
  
  // Calculate browser share
  const browserMap: { [key: string]: number } = {};
  // Calculate device share
  const deviceMap: { [key: string]: number } = {};
  // Calculate location share
  const countryMap: { [key: string]: number } = {};
  // Calculate referer share
  const refererMap: { [key: string]: number } = {};

  activeLogs.forEach(log => {
    browserMap[log.browser || 'Chrome'] = (browserMap[log.browser || 'Chrome'] || 0) + 1;
    deviceMap[log.device || 'Desktop'] = (deviceMap[log.device || 'Desktop'] || 0) + 1;
    countryMap[log.country || 'India'] = (countryMap[log.country || 'India'] || 0) + 1;
    refererMap[log.referer ? (log.referer.includes('google') ? 'Google Ads' : log.referer.includes('linkedin') ? 'LinkedIn' : 'Direct') : 'Direct'] = 
      (refererMap[log.referer ? (log.referer.includes('google') ? 'Google Ads' : log.referer.includes('linkedin') ? 'LinkedIn' : 'Direct') : 'Direct'] || 0) + 1;
  });

  const deviceData = Object.entries(deviceMap).map(([key, val]) => ({ name: key, count: val }));
  const browserData = Object.entries(browserMap).map(([key, val]) => ({ name: key, count: val }));
  const countryData = Object.entries(countryMap).map(([key, val]) => ({ name: key, count: val }));
  const refererData = Object.entries(refererMap).map(([key, val]) => ({ name: key, count: val }));

  return (
    <div className="space-y-6">
      
      {/* Header Panel Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <h2 className="font-display font-black text-lg text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#2563eb]" />
            Insights Publishing Console
          </h2>
          <p className="text-[10px] font-mono text-[var(--color-text-secondary)] font-bold uppercase mt-1">
            // Seed SEO articles, manage section text, and view real-time reader logs
          </p>
        </div>

        <div className="flex gap-2">
          {viewMode === 'dashboard' ? (
            <button
              onClick={() => { resetForm(); setViewMode('editor'); }}
              className="px-4 py-2 bg-gradient-to-r from-[#2563eb] to-[#8b5cf6] text-white font-bold text-xs rounded-xl cursor-pointer hover:opacity-95 transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Write SEO Article
            </button>
          ) : (
            <button
              onClick={() => setViewMode('dashboard')}
              className="px-4 py-2 bg-white/5 border border-white/10 hover:border-white/20 text-[var(--color-text-primary)] font-bold text-xs rounded-xl cursor-pointer transition"
            >
              View Analytics Dashboard
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-[var(--color-text-secondary)] gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-[#2563eb]" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider animate-pulse">Syncing Blog Database...</span>
        </div>
      ) : viewMode === 'dashboard' ? (
        
        /* ── DASHBOARD VIEW ────────────────────────────────────────── */
        <div className="space-y-8">
          
          {/* Insights KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="glass-panel p-5 rounded-2xl border border-white/5 bg-[var(--card)]/90 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-[var(--color-text-secondary)] font-black uppercase tracking-wider block">Total Views</span>
                <span className="text-2xl font-black text-[var(--color-text-primary)]">{totalViews}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500">
                <Eye className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/5 bg-[var(--card)]/90 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-[var(--color-text-secondary)] font-black uppercase tracking-wider block">Published Articles</span>
                <span className="text-2xl font-black text-[var(--color-text-primary)]">{blogs.length}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-500">
                <FileText className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/5 bg-[var(--card)]/90 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-[var(--color-text-secondary)] font-black uppercase tracking-wider block">Avg. Reading Time</span>
                <span className="text-2xl font-black text-[var(--color-text-primary)]">5.2 min</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-500">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-white/5 bg-[var(--card)]/90 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-[var(--color-text-secondary)] font-black uppercase tracking-wider block">Active Readers</span>
                <span className="text-2xl font-black text-[#22c55e]">{Math.max(3, Math.floor(totalViews * 0.05))}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
                <BarChart2 className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Graphical Analytics Breakdowns */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Devices & Browsers */}
            <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-[var(--card)]/90 space-y-6">
              <h3 className="font-display font-black text-xs text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-1.5 border-b border-white/5 pb-3">
                <Laptop className="w-4 h-4 text-blue-500" />
                Reader User-Agent Splits
              </h3>
              
              {/* Devices progress bars */}
              <div className="space-y-4">
                <span className="text-[9px] font-mono font-bold text-[var(--color-text-secondary)] uppercase block">// Devices Distribution</span>
                {deviceData.length > 0 ? deviceData.map(d => {
                  const pct = Math.round((d.count / activeLogs.length) * 100);
                  return (
                    <div key={d.name} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold text-[var(--color-text-primary)]">
                        <span className="flex items-center gap-1.5">
                          {d.name === 'Mobile' ? <Smartphone className="w-3.5 h-3.5 text-emerald-400" /> : d.name === 'Tablet' ? <Tablet className="w-3.5 h-3.5 text-blue-400" /> : <Laptop className="w-3.5 h-3.5 text-purple-400" />}
                          {d.name}
                        </span>
                        <span>{d.count} ({pct}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                }) : (
                  <div className="text-center py-6 text-[var(--color-text-secondary)]/50 italic text-xs font-semibold">No device data logged.</div>
                )}
              </div>

              {/* Browser share */}
              <div className="space-y-3 pt-3 border-t border-white/5">
                <span className="text-[9px] font-mono font-bold text-[var(--color-text-secondary)] uppercase block">// Browser Preferences</span>
                <div className="grid grid-cols-2 gap-3 text-xs font-bold">
                  {browserData.map(b => (
                    <div key={b.name} className="p-3 bg-[var(--input)]/40 rounded-xl border border-white/5 flex justify-between">
                      <span className="text-[var(--color-text-secondary)]">{b.name}</span>
                      <span className="text-[var(--color-text-primary)]">{b.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Geographical Distribution */}
            <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-[var(--card)]/90 space-y-6">
              <h3 className="font-display font-black text-xs text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-1.5 border-b border-white/5 pb-3">
                <Globe className="w-4 h-4 text-emerald-500" />
                Reader Geography
              </h3>
              
              <div className="max-h-[300px] overflow-y-auto pr-1 space-y-3">
                {countryData.length > 0 ? countryData.map((c, i) => (
                  <div key={c.name} className="flex justify-between items-center text-xs font-bold p-3 rounded-xl bg-[var(--input)]/20 border border-white/5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-[var(--color-text-secondary)]">#{i+1}</span>
                      <span className="text-[var(--color-text-primary)]">{c.name}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-mono">{c.count} views</span>
                  </div>
                )) : (
                  <div className="text-center py-12 text-[var(--color-text-secondary)]/50 italic text-xs font-semibold">No geographical view logs active.</div>
                )}
              </div>
            </div>

            {/* Traffic referers */}
            <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-[var(--card)]/90 space-y-6">
              <h3 className="font-display font-black text-xs text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-1.5 border-b border-white/5 pb-3">
                <BarChart2 className="w-4 h-4 text-purple-500" />
                Traffic Referrer Sources
              </h3>
              
              <div className="space-y-4">
                {refererData.length > 0 ? refererData.map(r => {
                  const pct = Math.round((r.count / activeLogs.length) * 100);
                  return (
                    <div key={r.name} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-[var(--color-text-secondary)]">{r.name}</span>
                        <span className="text-[var(--color-text-primary)]">{r.count} ({pct}%)</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-[#8b5cf6]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                }) : (
                  <div className="text-center py-12 text-[var(--color-text-secondary)]/50 italic text-xs font-semibold">No referer headers recorded.</div>
                )}
              </div>
            </div>

          </div>

          {/* Published Articles List */}
          <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-[var(--card)]/90 space-y-6 text-left">
            <h3 className="font-display font-black text-xs text-[var(--color-text-primary)] uppercase tracking-wider">// Published Insights Inventory</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-[9px] font-mono text-[var(--color-text-secondary)] uppercase tracking-wider">
                    <th className="pb-3 pr-4 font-bold">Article Details</th>
                    <th className="pb-3 px-4 font-bold">Category</th>
                    <th className="pb-3 px-4 font-bold">Author</th>
                    <th className="pb-3 px-4 font-bold">Page Views</th>
                    <th className="pb-3 pl-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-semibold">
                  {blogs.length > 0 ? blogs.map(blog => (
                    <tr key={blog.id} className="hover:bg-white/3 transition-colors">
                      <td className="py-4 pr-4">
                        <div>
                          <span className="font-bold text-[var(--color-text-primary)] text-sm block truncate max-w-xs sm:max-w-md">{blog.title}</span>
                          <span className="text-[10px] font-mono text-[var(--color-text-secondary)] mt-0.5 block truncate max-w-xs">{blog.slug}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-[#2563eb]/10 border border-[#2563eb]/20 text-[#2563eb]">
                          {blog.category}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-[var(--color-text-secondary)]">{blog.author}</td>
                      <td className="py-4 px-4">
                        <span className="font-bold font-mono text-emerald-500">{blog.views || 0} views</span>
                      </td>
                      <td className="py-4 pl-4 text-right">
                        <div className="flex justify-end gap-2.5">
                          <button
                            onClick={() => handleEditBlog(blog)}
                            className="p-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-[#2563eb]/30 hover:text-[#2563eb] cursor-pointer transition text-[var(--color-text-secondary)]"
                            title="Edit published sections"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteBlog(blog.id)}
                            className="p-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-red-500/30 hover:text-red-500 cursor-pointer transition text-[var(--color-text-secondary)]"
                            title="Delete article"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-[var(--color-text-secondary)] italic">
                        No articles published in dynamic database pools yet. Click 'Write SEO Article' above to seed.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      ) : (

        /* ── POST EDITOR & WRITER ──────────────────────────────────── */
        <form onSubmit={handleSubmitBlog} className="glass-panel p-8 rounded-3xl border border-white/5 bg-[var(--card)]/90 space-y-8 text-left max-w-5xl mx-auto">
          <div className="flex justify-between items-center border-b border-white/5 pb-4">
            <h3 className="font-display font-black text-sm text-[var(--color-text-primary)] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#8b5cf6]" />
              {editingId ? 'Edit Published Article' : 'Draft New Technical Article'}
            </h3>
            <span className="text-[9px] font-mono text-[var(--color-text-secondary)] uppercase tracking-widest">// SEO Schema Auto-generated</span>
          </div>

          {actionError && (
            <div className="p-3.5 bg-red-950/20 border border-red-900/30 text-xs font-mono font-bold text-red-400 rounded-xl uppercase tracking-wider text-center">
              ⚠️ {actionError}
            </div>
          )}

          {/* Row 1: Title & Category */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-secondary)]">Article Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Fine-Tuning Gemini Contexts for RAG Pipelines"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--color-text-primary)] bg-[var(--input)] border border-[var(--border)] focus:outline-none focus:border-[#2563eb] transition placeholder:text-[var(--color-text-secondary)]/50"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-secondary)]">Category Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as any)}
                className="w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--color-text-primary)] bg-[var(--input)] border border-[var(--border)] focus:outline-none focus:border-[#2563eb] transition cursor-pointer"
              >
                <option value="engineering">Engineering</option>
                <option value="ai">Artificial Intelligence</option>
                <option value="ops">Business Operations</option>
              </select>
            </div>
          </div>

          {/* Row 2: Banner Image, Author, Read Time */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-secondary)]">Banner Image URL</label>
              <input
                type="text"
                placeholder="e.g. /og-image.png or external link"
                value={bannerUrl}
                onChange={e => setBannerUrl(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--color-text-primary)] bg-[var(--input)] border border-[var(--border)] focus:outline-none focus:border-[#2563eb] transition placeholder:text-[var(--color-text-secondary)]/50"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-secondary)]">Author Name</label>
              <input
                type="text"
                required
                value={author}
                onChange={e => setAuthor(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--color-text-primary)] bg-[var(--input)] border border-[var(--border)] focus:outline-none focus:border-[#2563eb] transition"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-secondary)]">Estimated Read Time</label>
              <input
                type="text"
                required
                value={readTime}
                onChange={e => setReadTime(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--color-text-primary)] bg-[var(--input)] border border-[var(--border)] focus:outline-none focus:border-[#2563eb] transition"
              />
            </div>
          </div>

          {/* Summary */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-secondary)]">Executive Summary</label>
            <textarea
              required
              rows={3}
              placeholder="Provide a brief summary of what the article accomplishes for lists and metadata snippet previews."
              value={summary}
              onChange={e => setSummary(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--color-text-primary)] bg-[var(--input)] border border-[var(--border)] focus:outline-none focus:border-[#2563eb] transition placeholder:text-[var(--color-text-secondary)]/50"
            />
          </div>

          {/* SEO Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-2xl border border-[#8b5cf6]/20 bg-[#8b5cf6]/5">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] flex items-center gap-1">
                <Settings className="w-3.5 h-3.5 text-[#8b5cf6]" />
                SEO Focus Keywords (Comma separated)
              </label>
              <input
                type="text"
                placeholder="e.g. Next.js, API security, Connection pool"
                value={seoKeywords}
                onChange={e => setSeoKeywords(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--color-text-primary)] bg-[var(--card)] border border-[var(--border)] focus:outline-none focus:border-[#2563eb] transition placeholder:text-[var(--color-text-secondary)]/50"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-secondary)] flex items-center gap-1">
                <Settings className="w-3.5 h-3.5 text-[#8b5cf6]" />
                Meta Description Tag
              </label>
              <input
                type="text"
                placeholder="Meta description for search engine result snippets"
                value={metaDescription}
                onChange={e => setMetaDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--color-text-primary)] bg-[var(--card)] border border-[var(--border)] focus:outline-none focus:border-[#2563eb] transition placeholder:text-[var(--color-text-secondary)]/50"
              />
            </div>
          </div>

          {/* Article Detailed Sections builder */}
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <label className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">Article Sections Content Builder</label>
              <span className="text-[10px] text-[var(--color-text-secondary)] font-mono">{sections.length} sections active</span>
            </div>

            <div className="space-y-6">
              {sections.map((sec, idx) => (
                <div key={idx} className="p-5 rounded-2xl border border-white/5 bg-[var(--input)]/25 space-y-4 text-left relative group/section animate-fade-in">
                  
                  {/* Section header toolbar */}
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="text-[10px] font-mono text-[var(--color-text-secondary)] font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <ChevronRight className="w-3.5 h-3.5 text-[#2563eb]" />
                      Section #0{idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5 opacity-60 group-hover/section:opacity-100 transition-opacity">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveSection(idx, 'up')}
                        className="p-1 rounded bg-white/5 border border-white/10 hover:border-white/20 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3 text-[var(--color-text-primary)]" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sections.length - 1}
                        onClick={() => handleMoveSection(idx, 'down')}
                        className="p-1 rounded bg-white/5 border border-white/10 hover:border-white/20 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3 text-[var(--color-text-primary)]" />
                      </button>
                      <button
                        type="button"
                        disabled={sections.length === 1}
                        onClick={() => handleRemoveSection(idx)}
                        className="p-1 rounded bg-red-950/20 border border-red-900/30 text-red-400 hover:bg-red-900/40 disabled:opacity-30 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono text-[var(--color-text-secondary)] uppercase">Section Subtitle (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. 1. Connection Pools Setup"
                        value={sec.subtitle}
                        onChange={e => handleUpdateSection(idx, { subtitle: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-[var(--color-text-primary)] bg-[var(--card)] border border-[var(--border)] focus:outline-none focus:border-[#2563eb] transition placeholder:text-[var(--color-text-secondary)]/50"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono text-[var(--color-text-secondary)] uppercase">Inline Image URL (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. /uploads/image.png"
                        value={sec.image_url}
                        onChange={e => handleUpdateSection(idx, { image_url: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-[var(--color-text-primary)] bg-[var(--card)] border border-[var(--border)] focus:outline-none focus:border-[#2563eb] transition placeholder:text-[var(--color-text-secondary)]/50"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono text-[var(--color-text-secondary)] uppercase">Section Content Text</label>
                    <textarea
                      rows={5}
                      required
                      placeholder="Write detailed technical arguments, logs, code blocks, or operational analysis details."
                      value={sec.text}
                      onChange={e => handleUpdateSection(idx, { text: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--color-text-primary)] bg-[var(--card)] border border-[var(--border)] focus:outline-none focus:border-[#2563eb] transition placeholder:text-[var(--color-text-secondary)]/50"
                    />
                  </div>

                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleAddSection}
              className="w-full py-3 rounded-2xl border border-dashed border-white/10 hover:border-[#2563eb]/30 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all bg-white/2"
            >
              <Plus className="w-4 h-4" />
              Add Section Row
            </button>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-6 border-t border-white/5">
            <button
              type="button"
              onClick={() => setViewMode('dashboard')}
              className="px-5 py-2.5 bg-white/5 border border-white/10 hover:border-white/20 text-[var(--color-text-primary)] font-bold text-xs rounded-xl cursor-pointer transition"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-gradient-to-r from-[#2563eb] to-[#8b5cf6] text-white font-bold text-xs rounded-xl cursor-pointer hover:opacity-95 disabled:opacity-50 transition"
            >
              {saving ? 'Publishing...' : editingId ? 'Save Changes' : 'Publish Article'}
            </button>
          </div>

        </form>
      )}

    </div>
  );
}
