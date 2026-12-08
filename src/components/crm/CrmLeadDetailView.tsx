"use client";

import React, { useState } from 'react';
import {
  ArrowLeft, FileText, Globe, Compass, MessageSquare,
  Terminal, Laptop, Users, Layers, Activity, ExternalLink, Send
} from 'lucide-react';

import { Lead } from '../../types/crm';

interface CrmLeadDetailViewProps {
  lead: Lead;
  currentUser: { username: string; role: string; name: string } | null;
  updatingLead: boolean;
  onBack: () => void;
  handleUpdateLeadField: (fields: Partial<Lead>) => Promise<void>;
  handleAddNote: () => Promise<void>;
  newNote: string;
  setNewNote: (val: string) => void;
  statusOptions: string[];
  priorityOptions: string[];
  executivesList: string[];
}

function parseNotesThread(notesString: string | undefined | null) {
  if (!notesString) return [];
  try {
    const parsed = JSON.parse(notesString);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    return [{ id: 'legacy', author: 'System', role: 'Admin', text: notesString, timestamp: new Date().toISOString() }];
  }
  return [];
}

export default function CrmLeadDetailView({
  lead, currentUser, updatingLead, onBack,
  handleUpdateLeadField, handleAddNote, newNote, setNewNote,
  statusOptions, priorityOptions, executivesList,
}: CrmLeadDetailViewProps) {
  const [activeTab, setActiveTab] = useState<'project' | 'notes' | 'history'>('project');
  const notesList = parseNotesThread(lead.internal_notes);

  const parseActivity = () => {
    try { return JSON.parse(lead.activity_history || '[]'); }
    catch { return []; }
  };

  const selectCls = "px-3 py-[9px] bg-[var(--input)] border border-[var(--border)] rounded-lg text-[13px] font-medium text-white cursor-pointer focus:outline-none focus:border-violet-500/40 focus:shadow-[0_0_0_3px_var(--accent-glow)] appearance-none hover:bg-[var(--input-hover)] transition-all";

  const tabs = [
    { key: 'project' as const, label: 'Project Details' },
    { key: 'notes' as const, label: `Notes (${notesList.length})` },
    { key: 'history' as const, label: 'Activity' },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-5 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-hover)] transition-all">
            <ArrowLeft className="w-4 h-4 text-zinc-400" />
          </button>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-[10px] font-mono text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-md ring-1 ring-violet-500/15">{lead.lead_id}</span>
            </div>
            <h3 className="text-xl font-semibold text-white tracking-tight">{lead.name}</h3>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <select disabled={updatingLead} value={lead.status} onChange={(e) => handleUpdateLeadField({ status: e.target.value })} className={selectCls}>
            {statusOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
          <select disabled={updatingLead} value={lead.priority} onChange={(e) => handleUpdateLeadField({ priority: e.target.value })} className={selectCls}>
            {priorityOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Sidebar: Profile & Telemetry */}
        <div className="lg:col-span-4 space-y-4">
          {/* Client Profile */}
          <div className="card p-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[var(--border)] mb-3">
              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
                <Users className="w-3.5 h-3.5 text-blue-400" />
              </div>
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Client</h4>
            </div>
            <dl className="space-y-3 text-sm">
              {[
                ['Email', <a key="e" href={`mailto:${lead.email}`} className="text-blue-400 hover:text-blue-300 truncate transition-colors">{lead.email}</a>],
                ['Phone', lead.phone || 'N/A'],
                ['Country', `${lead.country_code ? `(${lead.country_code}) ` : ''}${lead.country || 'N/A'}`],
                ['Location', `${lead.city ? `${lead.city}, ` : ''}${lead.state || 'N/A'}`],
              ].map(([label, val]) => (
                <div key={label as string} className="flex justify-between items-center">
                  <dt className="text-[11px] text-zinc-500 font-medium">{label}</dt>
                  <dd className="text-[13px] text-white font-medium truncate max-w-[180px]">{val}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Company */}
          <div className="card p-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[var(--border)] mb-3">
              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center">
                <Layers className="w-3.5 h-3.5 text-violet-400" />
              </div>
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Company</h4>
            </div>
            <dl className="space-y-3 text-sm">
              {[
                ['Company', lead.company_name || 'Individual'],
                ['Industry', lead.industry || 'Other'],
                ['Size', lead.company_size || 'N/A'],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between items-center">
                  <dt className="text-[11px] text-zinc-500 font-medium">{label}</dt>
                  <dd className="text-[13px] text-white font-medium">{val}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Telemetry */}
          <div className="card p-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[var(--border)] mb-3">
              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-cyan-500/20 to-teal-500/20 flex items-center justify-center">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Telemetry</h4>
            </div>
            <dl className="space-y-2.5 text-xs font-mono text-zinc-500">
              <div className="flex justify-between"><dt>IP</dt><dd className="text-zinc-300">{lead.ip_address || '—'}</dd></div>
              <div className="flex justify-between items-center">
                <dt className="flex items-center gap-1"><Laptop className="w-3 h-3" /> Device</dt>
                <dd className="text-zinc-300">{lead.device || 'Desktop'} · {lead.browser || '—'}</dd>
              </div>
              <div className="flex justify-between"><dt>Created</dt><dd className="text-zinc-300">{new Date(lead.created_at).toLocaleString()}</dd></div>
              {lead.user_country && <div className="flex justify-between"><dt>Geo</dt><dd className="text-zinc-300">{lead.user_country}</dd></div>}
            </dl>
          </div>
        </div>

        {/* Workspace Tabs */}
        <div className="lg:col-span-8 space-y-4">
          {/* Tab Bar */}
          <div className="flex gap-1 p-1 card">
            {tabs.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex-1 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                  activeTab === key ? 'bg-[var(--surface-active)] text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'project' && (
            <div className="card p-5 space-y-5">
              <div>
                <span className="text-[11px] text-zinc-500 font-medium block mb-1">Service Required</span>
                <h4 className="text-lg font-semibold text-white tracking-tight">{lead.service_required}</h4>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 bg-[var(--background)] rounded-xl border border-[var(--border)]">
                {[
                  ['Budget', lead.budget, 'text-emerald-400'],
                  ['Timeline', lead.preferred_timeline || 'ASAP', 'text-white'],
                  ['Job Title', lead.job_title || 'N/A', 'text-white'],
                  ['Executive', null, 'text-blue-400'],
                ].map(([label, val, cls]) => (
                  <div key={label as string}>
                    <span className="text-[10px] text-zinc-600 font-semibold uppercase tracking-widest block mb-1">{label}</span>
                    {label === 'Executive' ? (
                      currentUser?.role === 'Developer' ? (
                        <span className={`text-[13px] font-medium ${cls}`}>{lead.assigned_executive || 'Unassigned'}</span>
                      ) : (
                        <select
                          disabled={updatingLead}
                          value={lead.assigned_executive || 'Unassigned'}
                          onChange={(e) => handleUpdateLeadField({ assigned_executive: e.target.value })}
                          className="px-2 py-1 rounded-lg border text-xs font-medium bg-[var(--input)] border-[var(--border)] text-white cursor-pointer appearance-none hover:bg-[var(--input-hover)] transition-all"
                        >
                          {executivesList.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                      )
                    ) : (
                      <span className={`text-[13px] font-medium ${cls}`}>{val}</span>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <span className="text-[11px] text-zinc-500 font-medium block mb-2">Description</span>
                <div className="p-4 bg-[var(--background)] border border-[var(--border)] rounded-xl text-[13px] text-zinc-300 whitespace-pre-wrap leading-relaxed">
                  {lead.description}
                </div>
              </div>

              {(lead.document_url || lead.images_url || lead.wireframes_url) ? (
                <div>
                  <span className="text-[11px] text-zinc-500 font-medium block mb-2">Uploads</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { url: lead.document_url, label: 'Document', icon: FileText, gradient: 'from-blue-500/10 to-cyan-500/10', text: 'text-blue-400', ring: 'ring-blue-500/15' },
                      { url: lead.images_url, label: 'References', icon: Globe, gradient: 'from-violet-500/10 to-purple-500/10', text: 'text-violet-400', ring: 'ring-violet-500/15' },
                      { url: lead.wireframes_url, label: 'Wireframes', icon: Compass, gradient: 'from-cyan-500/10 to-teal-500/10', text: 'text-cyan-400', ring: 'ring-cyan-500/15' },
                    ].filter(x => x.url).map(({ url, label, icon: Icon, gradient, text, ring }) => (
                      <a key={label} href={url!} target="_blank" rel="noopener noreferrer" className={`flex items-center justify-between p-3 rounded-xl bg-gradient-to-br ${gradient} ring-1 ${ring} text-xs font-medium transition-all hover:scale-[1.02] ${text}`}>
                        <span className="flex items-center gap-1.5"><Icon className="w-4 h-4" />{label}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-8 bg-[var(--background)] border border-dashed border-[var(--border)] rounded-xl text-center text-[13px] text-zinc-500">
                  No reference documents uploaded.
                </div>
              )}
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="card p-5 space-y-4">
              <div className="space-y-3 max-h-[400px] overflow-y-auto hide-scrollbar">
                {notesList.length > 0 ? notesList.map((comment: any, idx: number) => (
                  <div key={comment.id || idx} className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--background)]">
                    <div className="flex justify-between items-center text-[11px] text-zinc-500 mb-2">
                      <span className="font-medium text-violet-400">{comment.author} <span className="text-zinc-600">({comment.role})</span></span>
                      <span>{new Date(comment.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-[13px] text-zinc-300 whitespace-pre-wrap leading-relaxed">{comment.text}</p>
                  </div>
                )) : (
                  <div className="text-center py-14 text-[13px] text-zinc-500 border border-dashed border-[var(--border)] rounded-xl">
                    No notes yet.
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-3 border-t border-[var(--border)]">
                <input
                  type="text"
                  placeholder="Add a note…"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                  className="input-premium flex-1"
                />
                <button
                  onClick={handleAddNote}
                  disabled={updatingLead || !newNote.trim()}
                  className="btn-primary flex items-center gap-1.5 !px-4"
                >
                  <Send className="w-3.5 h-3.5" /> Post
                </button>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="card p-5 space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-[var(--border)]">
                <h4 className="text-[14px] font-medium text-white">Timeline</h4>
                <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full ring-1 ring-emerald-500/15">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-soft" />
                  Live
                </span>
              </div>

              <div className="space-y-4 max-h-[450px] overflow-y-auto hide-scrollbar">
                {parseActivity().length > 0 ? parseActivity().map((evt: any, idx: number) => (
                  <div key={idx} className="flex gap-3 items-start border-l-2 border-zinc-800 pl-4 relative ml-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-violet-400 to-blue-400 absolute left-[-6px] top-1.5 ring-2 ring-[var(--background)]" />
                    <div>
                      <span className="text-[11px] text-zinc-500 block">{new Date(evt.timestamp).toLocaleString()}</span>
                      <span className="text-[13px] text-zinc-300 block mt-0.5">{evt.action}</span>
                      <span className="text-[10px] text-violet-400 font-mono mt-0.5 block">{evt.executive}</span>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-14 text-[13px] text-zinc-500 border border-dashed border-[var(--border)] rounded-xl">
                    No activity logged yet.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
