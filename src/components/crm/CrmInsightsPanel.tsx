"use client";

import React, { useState, useEffect } from 'react';
import {
  BookOpen, Edit, Trash2, Plus, X, ArrowUp, ArrowDown,
  Loader2, Eye, Clock, FileText, Laptop, Smartphone, Tablet, Globe, BarChart2, Send, Sparkles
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
  const [drafts, setDrafts] = useState<any[]>([]);
  const [reviewingDraftId, setReviewingDraftId] = useState<number | null>(null);
  const [draftBusyId, setDraftBusyId] = useState<number | null>(null);
  const [analytics, setAnalytics] = useState<{ views: any[]; logs: any[] }>({ views: [], logs: [] });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'dashboard' | 'editor'>('dashboard');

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

  const loadData = async () => {
    setLoading(true);
    try {
      const [blogsRes, statsRes, draftsRes] = await Promise.all([
        apiClient.fetch('/api/blogs'),
        apiClient.fetch('/api/blogs/analytics', { headers: { Authorization: `Bearer ${token}` } }),
        apiClient.fetch('/api/blogs/drafts'),
      ]);
      if (blogsRes.ok) { const d = await blogsRes.json(); setBlogs(d.blogs || []); }
      if (draftsRes.ok) { const d = await draftsRes.json(); setDrafts(d.drafts || []); }
      if (statsRes.ok) { const d = await statsRes.json(); setAnalytics(d); }
    } catch (err) {
      console.error('Failed to load blog data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [token]);

  const handleAddSection = () => setSections([...sections, { subtitle: '', text: '', image_url: '' }]);
  const handleRemoveSection = (i: number) => setSections(sections.filter((_, idx) => idx !== i));
  const handleUpdateSection = (i: number, fields: Partial<Section>) => {
    const u = [...sections]; u[i] = { ...u[i], ...fields }; setSections(u);
  };
  const handleMoveSection = (i: number, dir: 'up' | 'down') => {
    const t = dir === 'up' ? i - 1 : i + 1;
    if (t < 0 || t >= sections.length) return;
    const u = [...sections]; [u[i], u[t]] = [u[t], u[i]]; setSections(u);
  };

  const resetForm = () => {
    setReviewingDraftId(null);
    setEditingId(null); setTitle(''); setCategory('engineering'); setSummary('');
    setBannerUrl(''); setAuthor('WebFarm Technical Writer'); setReadTime('5 min read');
    setSeoKeywords(''); setMetaDescription('');
    setSections([{ subtitle: '', text: '', image_url: '' }]); setActionError('');
  };

  const handleSubmitBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !summary || !author || !readTime) { setActionError('Title, Summary, Author, and Read Time are required.'); return; }
    setSaving(true); setActionError('');
    try {
      const response = await apiClient.fetch('/api/blogs', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: editingId, title, category, summary, banner_url: bannerUrl, author, read_time: readTime, seo_keywords: seoKeywords, meta_description: metaDescription, sections }),
      });
      if (response.ok) {
        // A reviewed draft is now live, so remove it from the drafts list.
        if (reviewingDraftId) await apiClient.fetch(`/api/blogs/drafts?id=${reviewingDraftId}`, { method: 'DELETE' });
        resetForm(); setViewMode('dashboard'); await loadData();
      }
      else { const d = await response.json(); setActionError(d.message || 'Error processing blog.'); }
    } catch { setActionError('Network error.'); }
    finally { setSaving(false); }
  };

  const handleEditBlog = (blog: any) => {
    setEditingId(blog.id); setTitle(blog.title); setCategory(blog.category); setSummary(blog.summary);
    setBannerUrl(blog.banner_url || ''); setAuthor(blog.author); setReadTime(blog.read_time);
    setSeoKeywords(blog.seo_keywords || ''); setMetaDescription(blog.meta_description || '');
    try { setSections(typeof blog.sections === 'string' ? JSON.parse(blog.sections) : blog.sections); }
    catch { setSections([{ subtitle: '', text: blog.sections || '', image_url: '' }]); }
    setViewMode('editor');
  };

  const handleReviewDraft = (draft: any) => {
    handleEditBlog(draft);
    setEditingId(null);
    setReviewingDraftId(draft.id);
  };

  const handlePublishDraft = async (draft: any) => {
    if (!confirm(`Publish "${draft.title}" to webfarmtech.com now?`)) return;
    setDraftBusyId(draft.id);
    try {
      const r = await apiClient.fetch('/api/blogs/drafts/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: draft.id }),
      });
      if (r.ok) await loadData(); else alert('Failed to publish draft.');
    } catch { alert('Network error.'); }
    finally { setDraftBusyId(null); }
  };

  const handleDeleteDraft = async (draft: any) => {
    if (!confirm(`Discard the draft "${draft.title}"?`)) return;
    setDraftBusyId(draft.id);
    try {
      const r = await apiClient.fetch(`/api/blogs/drafts?id=${draft.id}`, { method: 'DELETE' });
      if (r.ok) await loadData(); else alert('Failed to discard draft.');
    } catch { alert('Network error.'); }
    finally { setDraftBusyId(null); }
  };

  const handleDeleteBlog = async (id: number) => {
    if (!confirm('Delete this article permanently?')) return;
    try {
      const r = await apiClient.fetch(`/api/blogs?id=${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      if (r.ok) await loadData(); else alert('Failed to delete.');
    } catch { alert('Network error.'); }
  };

  const totalViews = blogs.reduce((s, b) => s + (b.views || 0), 0);
  const activeLogs = analytics.logs || [];

  const deviceMap: Record<string, number> = {};
  const browserMap: Record<string, number> = {};
  const countryMap: Record<string, number> = {};
  const refererMap: Record<string, number> = {};
  activeLogs.forEach(log => {
    deviceMap[log.device || 'Desktop'] = (deviceMap[log.device || 'Desktop'] || 0) + 1;
    browserMap[log.browser || 'Chrome'] = (browserMap[log.browser || 'Chrome'] || 0) + 1;
    countryMap[log.country || 'India'] = (countryMap[log.country || 'India'] || 0) + 1;
    const ref = log.referer ? (log.referer.includes('google') ? 'Google' : log.referer.includes('linkedin') ? 'LinkedIn' : 'Direct') : 'Direct';
    refererMap[ref] = (refererMap[ref] || 0) + 1;
  });

  const toList = (m: Record<string, number>) => Object.entries(m).map(([name, count]) => ({ name, count }));
  const deviceData = toList(deviceMap);
  const browserData = toList(browserMap);
  const countryData = toList(countryMap);
  const refererData = toList(refererMap);

  const labelCls = "text-[10px] font-semibold text-zinc-500 uppercase tracking-widest block mb-1.5";

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div className="w-10 h-10 rounded-full bg-violet-500/10 flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-violet-400" />
        </div>
        <span className="text-[13px] text-zinc-500">Loading blogs…</span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500/20 to-blue-500/20 flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-violet-400" />
          </div>
          <h2 className="text-[14px] font-semibold text-white">Insights Console</h2>
        </div>
        {viewMode === 'dashboard' ? (
          <button onClick={() => { resetForm(); setViewMode('editor'); }} className="btn-primary flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Write Article
          </button>
        ) : (
          <button onClick={() => setViewMode('dashboard')} className="px-3.5 py-2 card text-zinc-300 text-xs font-medium hover:bg-[var(--surface-hover)] transition-all flex items-center">
            Back to Dashboard
          </button>
        )}
      </div>

      {viewMode === 'dashboard' ? (
        <div className="space-y-5">
          {/* KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Total Views', value: totalViews, icon: Eye, gradient: 'from-blue-500 to-cyan-500', glow: 'shadow-blue-500/10' },
              { label: 'Published', value: blogs.length, icon: FileText, gradient: 'from-violet-500 to-purple-500', glow: 'shadow-violet-500/10' },
              { label: 'Avg. Read Time', value: '5.2 min', icon: Clock, gradient: 'from-emerald-500 to-green-500', glow: 'shadow-emerald-500/10' },
              { label: 'Active Readers', value: Math.max(3, Math.floor(totalViews * 0.05)), icon: BarChart2, gradient: 'from-cyan-500 to-teal-500', glow: 'shadow-cyan-500/10' },
            ].map(({ label, value, icon: Icon, gradient, glow }) => (
              <div key={label} className="card p-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-widest block">{label}</span>
                  <span className="text-xl font-bold text-white mt-1 block tabular-nums tracking-tight">{value}</span>
                </div>
                <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${gradient} ${glow} shadow-lg flex items-center justify-center`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
              </div>
            ))}
          </div>

          {/* Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div className="card p-4 space-y-4">
              <div className="flex items-center gap-1.5 pb-2 border-b border-[var(--border)]">
                <Laptop className="w-3.5 h-3.5 text-blue-400" />
                <h3 className="text-xs font-semibold text-zinc-400">Devices & Browsers</h3>
              </div>
              <div className="space-y-3">
                {deviceData.length > 0 ? deviceData.map(d => {
                  const pct = Math.round((d.count / activeLogs.length) * 100);
                  return (
                    <div key={d.name} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-zinc-300 font-medium">
                          {d.name === 'Mobile' ? <Smartphone className="w-3 h-3" /> : d.name === 'Tablet' ? <Tablet className="w-3 h-3" /> : <Laptop className="w-3 h-3" />}
                          {d.name}
                        </span>
                        <span className="text-zinc-500 font-mono">{d.count} ({pct}%)</span>
                      </div>
                      <div className="h-[5px] rounded-full bg-white/[0.03] overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                }) : <p className="text-xs text-zinc-600 text-center py-4">No device data.</p>}
              </div>
              {browserData.length > 0 && (
                <div className="pt-3 border-t border-[var(--border)] grid grid-cols-2 gap-2">
                  {browserData.map(b => (
                    <div key={b.name} className="p-2 bg-[var(--background)] rounded-lg border border-[var(--border)] flex justify-between text-xs">
                      <span className="text-zinc-500">{b.name}</span>
                      <span className="text-zinc-300 tabular-nums font-mono">{b.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card p-4 space-y-3">
              <div className="flex items-center gap-1.5 pb-2 border-b border-[var(--border)]">
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <h3 className="text-xs font-semibold text-zinc-400">Geography</h3>
              </div>
              <div className="max-h-[260px] overflow-y-auto space-y-2 hide-scrollbar">
                {countryData.length > 0 ? countryData.map((c, i) => (
                  <div key={c.name} className="flex justify-between items-center text-xs p-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)]">
                    <span className="text-zinc-300 font-medium">#{i + 1} {c.name}</span>
                    <span className="text-emerald-400 font-mono font-semibold">{c.count}</span>
                  </div>
                )) : <p className="text-xs text-zinc-600 text-center py-8">No data.</p>}
              </div>
            </div>

            <div className="card p-4 space-y-3">
              <div className="flex items-center gap-1.5 pb-2 border-b border-[var(--border)]">
                <BarChart2 className="w-3.5 h-3.5 text-violet-400" />
                <h3 className="text-xs font-semibold text-zinc-400">Referrers</h3>
              </div>
              <div className="space-y-3">
                {refererData.length > 0 ? refererData.map(r => {
                  const pct = Math.round((r.count / activeLogs.length) * 100);
                  return (
                    <div key={r.name} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-400 font-medium">{r.name}</span>
                        <span className="text-zinc-300 font-mono">{r.count} ({pct}%)</span>
                      </div>
                      <div className="h-[5px] rounded-full bg-white/[0.03] overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-violet-400" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                }) : <p className="text-xs text-zinc-600 text-center py-8">No data.</p>}
              </div>
            </div>
          </div>

          {/* Drafts waiting for review */}
          {drafts.length > 0 && (
            <div className="card overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--border)] flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <h3 className="text-xs font-semibold text-zinc-300">Drafts waiting for review ({drafts.length})</h3>
                <span className="text-[11px] text-zinc-600 ml-auto">Not visible on the website until published</span>
              </div>
              <div className="divide-y divide-[var(--border)]">
                {drafts.map(draft => (
                  <div key={draft.id} className="px-4 py-3.5 flex items-center gap-3 hover:bg-[var(--surface-hover)] transition-all">
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-medium text-white truncate">{draft.title}</div>
                      <div className="text-[11px] text-zinc-500 truncate mt-0.5">
                        {draft.category} · {draft.source === 'automation' ? 'Written by Claude' : 'Saved draft'} · {new Date(draft.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <button onClick={() => handleReviewDraft(draft)} disabled={draftBusyId === draft.id} className="px-3 py-1.5 card text-zinc-300 text-xs font-medium hover:bg-[var(--surface-hover)] transition-all flex items-center gap-1.5">
                      <Edit className="w-3.5 h-3.5" /> Review
                    </button>
                    <button onClick={() => handlePublishDraft(draft)} disabled={draftBusyId === draft.id} className="btn-primary flex items-center gap-1.5">
                      {draftBusyId === draft.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />} Publish
                    </button>
                    <button onClick={() => handleDeleteDraft(draft)} disabled={draftBusyId === draft.id} className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-all" title="Discard draft">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Articles Table */}
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)] text-zinc-500">
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest">Article</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest">Category</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest">Author</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest">Views</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest w-24"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {blogs.length > 0 ? blogs.map(blog => (
                    <tr key={blog.id} className="hover:bg-[var(--surface-hover)] transition-all">
                      <td className="px-4 py-3.5">
                        <div className="text-[13px] font-medium text-white truncate max-w-xs">{blog.title}</div>
                        <div className="text-[11px] text-zinc-600 font-mono truncate max-w-xs mt-0.5">{blog.slug}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-400 ring-1 ring-violet-500/15">{blog.category}</span>
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-zinc-400">{blog.author}</td>
                      <td className="px-4 py-3.5 text-[13px] font-mono text-emerald-400 font-semibold">{blog.views || 0}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex gap-1.5 justify-end">
                          <button onClick={() => handleEditBlog(blog)} className="p-1.5 rounded-lg text-zinc-500 hover:text-violet-400 hover:bg-violet-500/10 transition-all" title="Edit">
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDeleteBlog(blog.id)} className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-all" title="Delete">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={5} className="py-14 text-center text-[13px] text-zinc-500">No articles published yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* EDITOR */
        <form onSubmit={handleSubmitBlog} className="card p-5 sm:p-6 space-y-5 max-w-4xl mx-auto">
          <h3 className="text-[15px] font-semibold text-white border-b border-[var(--border)] pb-3">
            {editingId ? 'Edit Article' : reviewingDraftId ? 'Review Draft' : 'New Article'}
          </h3>

          {actionError && (
            <div className="p-3 bg-red-500/5 border border-red-500/15 text-[13px] text-red-400 rounded-xl text-center">{actionError}</div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className={labelCls}>Title</label>
              <input type="text" required placeholder="Article title" value={title} onChange={e => setTitle(e.target.value)} className="input-premium" />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <select value={category} onChange={e => setCategory(e.target.value as any)} className="input-premium cursor-pointer">
                <option value="engineering">Engineering</option>
                <option value="ai">AI</option>
                <option value="ops">Operations</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className={labelCls}>Banner URL</label><input type="text" placeholder="/og-image.png" value={bannerUrl} onChange={e => setBannerUrl(e.target.value)} className="input-premium" /></div>
            <div><label className={labelCls}>Author</label><input type="text" required value={author} onChange={e => setAuthor(e.target.value)} className="input-premium" /></div>
            <div><label className={labelCls}>Read Time</label><input type="text" required value={readTime} onChange={e => setReadTime(e.target.value)} className="input-premium" /></div>
          </div>

          <div>
            <label className={labelCls}>Summary</label>
            <textarea required rows={3} placeholder="Brief summary…" value={summary} onChange={e => setSummary(e.target.value)} className="input-premium" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl border border-violet-500/10 bg-violet-500/[0.02]">
            <div><label className={labelCls}>SEO Keywords</label><input type="text" placeholder="keyword1, keyword2" value={seoKeywords} onChange={e => setSeoKeywords(e.target.value)} className="input-premium" /></div>
            <div><label className={labelCls}>Meta Description</label><input type="text" placeholder="Search snippet…" value={metaDescription} onChange={e => setMetaDescription(e.target.value)} className="input-premium" /></div>
          </div>

          {/* Sections */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-white">Sections</label>
              <span className="text-[11px] text-zinc-500 font-mono">{sections.length} section{sections.length !== 1 ? 's' : ''}</span>
            </div>
            {sections.map((sec, idx) => (
              <div key={idx} className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--background)] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-zinc-500 font-semibold">Section {idx + 1}</span>
                  <div className="flex gap-1">
                    <button type="button" disabled={idx === 0} onClick={() => handleMoveSection(idx, 'up')} className="p-1 rounded-md text-zinc-500 hover:text-white disabled:opacity-30 transition-colors"><ArrowUp className="w-3 h-3" /></button>
                    <button type="button" disabled={idx === sections.length - 1} onClick={() => handleMoveSection(idx, 'down')} className="p-1 rounded-md text-zinc-500 hover:text-white disabled:opacity-30 transition-colors"><ArrowDown className="w-3 h-3" /></button>
                    <button type="button" disabled={sections.length === 1} onClick={() => handleRemoveSection(idx)} className="p-1 rounded-md text-red-400 hover:bg-red-500/10 disabled:opacity-30 transition-colors"><X className="w-3 h-3" /></button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input type="text" placeholder="Subtitle (optional)" value={sec.subtitle} onChange={e => handleUpdateSection(idx, { subtitle: e.target.value })} className="input-premium" />
                  <input type="text" placeholder="Image URL (optional)" value={sec.image_url} onChange={e => handleUpdateSection(idx, { image_url: e.target.value })} className="input-premium" />
                </div>
                <textarea rows={4} required placeholder="Section content…" value={sec.text} onChange={e => handleUpdateSection(idx, { text: e.target.value })} className="input-premium" />
              </div>
            ))}
            <button type="button" onClick={handleAddSection} className="w-full py-2.5 rounded-xl border border-dashed border-[var(--border)] text-zinc-500 hover:text-zinc-300 hover:border-[var(--border-hover)] text-xs font-medium flex items-center justify-center gap-1 transition-all">
              <Plus className="w-3.5 h-3.5" /> Add Section
            </button>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-[var(--border)]">
            <button type="button" onClick={() => setViewMode('dashboard')} className="px-4 py-2.5 card text-zinc-300 text-xs font-medium hover:bg-[var(--surface-hover)] transition-all">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Publishing…' : editingId ? 'Save' : 'Publish'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
