"use client";

import React, { useState } from 'react';
import { Search, Download, ChevronRight, Sparkles, LayoutGrid, List } from 'lucide-react';
import { Lead } from '../../types/crm';
import { LEAD_STATUSES, LEAD_PRIORITIES, LEAD_INDUSTRIES } from '@/lib/adminConfig';

interface CrmLeadsListProps {
  leads: Lead[];
  filteredLeads: Lead[];
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  priorityFilter: string;
  setPriorityFilter: (v: string) => void;
  industryFilter: string;
  setIndustryFilter: (v: string) => void;
  handleExportLeads: () => void;
  selectedLead: Lead | null;
  setSelectedLead: (lead: Lead | null) => void;
  onOpenDetailView: (leadId: string) => void;
  handleUpdateLeadField?: (leadId: string, field: string, val: any) => Promise<void>;
}

const statusOptions: string[] = [...LEAD_STATUSES];
const priorityOptions: string[] = [...LEAD_PRIORITIES];
const industryOptions: string[] = [...LEAD_INDUSTRIES];

function statusColor(status: string) {
  if (status === 'Won') return 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20';
  if (status === 'Lost') return 'bg-red-500/10 text-red-400 ring-red-500/20';
  if (status === 'Proposal Sent' || status === 'Negotiation') return 'bg-cyan-500/10 text-cyan-400 ring-cyan-500/20';
  if (status === 'Qualified') return 'bg-violet-500/10 text-violet-400 ring-violet-500/20';
  return 'bg-blue-500/10 text-blue-400 ring-blue-500/20';
}

function priorityColor(priority: string) {
  if (priority === 'Urgent') return 'bg-red-500/10 text-red-400';
  if (priority === 'High') return 'bg-orange-500/10 text-orange-400';
  return 'bg-white/[0.04] text-zinc-400';
}

export default function CrmLeadsList({
  filteredLeads, searchTerm, setSearchTerm,
  statusFilter, setStatusFilter, priorityFilter, setPriorityFilter,
  industryFilter, setIndustryFilter, handleExportLeads,
  selectedLead, setSelectedLead, onOpenDetailView, handleUpdateLeadField,
}: CrmLeadsListProps) {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');

  const groupedLeads = statusOptions.reduce((acc, status) => {
    acc[status] = filteredLeads.filter(l => l.status === status);
    return acc;
  }, {} as Record<string, Lead[]>);

  const selectCls = "px-3 py-[9px] bg-[var(--input)] border border-[var(--border)] rounded-lg text-xs font-medium text-zinc-300 cursor-pointer focus:outline-none focus:border-violet-500/40 focus:shadow-[0_0_0_3px_var(--accent-glow)] appearance-none transition-all hover:bg-[var(--input-hover)]";

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="card p-3 flex flex-col xl:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, email, company, or ID…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-premium !pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full xl:w-auto">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectCls}>
            <option value="All">All Statuses</option>
            {statusOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className={selectCls}>
            <option value="All">All Priorities</option>
            {priorityOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
          <select value={industryFilter} onChange={(e) => setIndustryFilter(e.target.value)} className={selectCls}>
            <option value="All">All Industries</option>
            {industryOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>

          <div className="flex bg-[var(--input)] border border-[var(--border)] rounded-lg p-0.5 gap-0.5">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-[7px] rounded-md transition-all ${viewMode === 'kanban' ? 'bg-violet-500/15 text-violet-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-[7px] rounded-md transition-all ${viewMode === 'list' ? 'bg-violet-500/15 text-violet-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button onClick={handleExportLeads} className="p-2 rounded-lg border border-[var(--border)] bg-[var(--input)] text-zinc-400 hover:text-white hover:bg-[var(--input-hover)] transition-all" title="Export CSV">
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      {filteredLeads.length === 0 ? (
        <div className="text-center py-20 card space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500/10 to-blue-500/10 flex items-center justify-center mx-auto ring-1 ring-violet-500/10">
            <Sparkles className="w-6 h-6 text-violet-400" />
          </div>
          <h4 className="text-[14px] font-medium text-white">No leads match filters</h4>
          <p className="text-[13px] text-zinc-500 max-w-xs mx-auto">Try adjusting your search or filters.</p>
        </div>
      ) : viewMode === 'kanban' ? (
        <div className="flex gap-3 overflow-x-auto pb-4 hide-scrollbar snap-x">
          {statusOptions.map(status => (
            <div key={status} className="flex-shrink-0 w-[300px] card p-3 snap-start flex flex-col max-h-[780px]">
              <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-widest">{status}</h3>
                <span className="text-[11px] font-semibold text-zinc-500 tabular-nums bg-white/[0.04] px-2 py-0.5 rounded-full font-mono">
                  {groupedLeads[status].length}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 hide-scrollbar">
                {groupedLeads[status].map(lead => (
                  <div
                    key={lead.id}
                    onClick={() => setSelectedLead(lead)}
                    className={`bg-[var(--background)] border p-3.5 rounded-xl cursor-pointer transition-all duration-150 hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5 ${
                      selectedLead?.id === lead.id ? 'border-violet-500/40 shadow-md shadow-violet-500/5' : 'border-[var(--border)] hover:border-[var(--border-hover)]'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-mono text-zinc-600">{lead.lead_id}</span>
                      <select
                        className="text-[10px] bg-transparent text-zinc-500 cursor-pointer focus:outline-none appearance-none hover:text-white"
                        title="Change Status"
                        value={lead.status}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleUpdateLeadField?.(lead.lead_id, 'status', e.target.value);
                        }}
                      >
                        {statusOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    </div>

                    <h4 className="text-[13px] font-medium text-white mb-1 leading-snug">{lead.name}</h4>
                    <p className="text-[11px] text-zinc-500 line-clamp-2 mb-3 leading-relaxed">{lead.description || lead.service_required}</p>

                    <div className="flex items-center justify-between pt-2.5 border-t border-[var(--border)]">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${priorityColor(lead.priority)}`}>
                        {lead.priority}
                      </span>
                      <button
                        onClick={(e) => { e.stopPropagation(); onOpenDetailView(lead.lead_id); }}
                        className="text-[10px] font-medium text-violet-400 hover:text-violet-300 flex items-center gap-0.5 transition-colors"
                      >
                        Open <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
                {groupedLeads[status].length === 0 && (
                  <div className="py-10 text-center text-[11px] text-zinc-600 border border-dashed border-[var(--border)] rounded-xl">
                    No leads
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-[var(--border)] text-zinc-500">
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest">Lead</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest">Service</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest">Status</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest">Priority</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest">Budget</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest">Date</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest w-20"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    onClick={() => setSelectedLead(lead)}
                    className={`hover:bg-[var(--surface-hover)] transition-all cursor-pointer ${
                      selectedLead?.id === lead.id ? 'bg-violet-500/[0.03]' : ''
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <div className="text-[13px] font-medium text-white">{lead.name}</div>
                      <div className="text-[11px] text-zinc-500">{lead.company_name || lead.email}</div>
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-zinc-400">{lead.service_required}</td>
                    <td className="px-4 py-3.5">
                      {handleUpdateLeadField ? (
                        <select
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-full cursor-pointer focus:outline-none appearance-none ring-1 ${statusColor(lead.status)}`}
                          value={lead.status}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => { e.stopPropagation(); handleUpdateLeadField(lead.lead_id, 'status', e.target.value); }}
                        >
                          {statusOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                      ) : (
                        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ring-1 ${statusColor(lead.status)}`}>{lead.status}</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${priorityColor(lead.priority)}`}>{lead.priority}</span>
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-zinc-400">{lead.budget}</td>
                    <td className="px-4 py-3.5 text-[13px] text-zinc-500">{new Date(lead.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3.5">
                      <button
                        onClick={(e) => { e.stopPropagation(); onOpenDetailView(lead.lead_id); }}
                        className="px-3 py-1.5 rounded-lg bg-violet-500/10 text-violet-400 text-xs font-medium hover:bg-violet-500/20 transition-all flex items-center gap-1"
                      >
                        Open <ChevronRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
