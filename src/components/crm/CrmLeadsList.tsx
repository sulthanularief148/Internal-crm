"use client";

import React, { useState } from 'react';
import { Search, Download, ChevronRight, Sparkles, MoreVertical, LayoutGrid, List } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lead } from '../../types/crm';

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

const statusOptions = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'];
const priorityOptions = ['Low', 'Medium', 'High', 'Urgent'];
const industryOptions = ['SaaS', 'Healthcare', 'E-commerce', 'Finance', 'EdTech', 'Real Estate', 'Logistics', 'Other'];

export default function CrmLeadsList({
  leads,
  filteredLeads,
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  industryFilter,
  setIndustryFilter,
  handleExportLeads,
  selectedLead,
  setSelectedLead,
  onOpenDetailView,
  handleUpdateLeadField
}: CrmLeadsListProps) {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');

  // Group leads for Kanban
  const groupedLeads = statusOptions.reduce((acc, status) => {
    acc[status] = filteredLeads.filter(l => l.status === status);
    return acc;
  }, {} as Record<string, Lead[]>);

  const getStatusColor = (status: string) => {
    if (status === 'Won') return 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300';
    if (status === 'Lost') return 'bg-red-500/20 border-red-500/40 text-red-300';
    if (status === 'Proposal Sent' || status === 'Negotiation') return 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300';
    if (status === 'Qualified') return 'bg-purple-500/20 border-purple-500/40 text-purple-300';
    return 'bg-blue-500/20 border-blue-500/40 text-blue-300';
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Search and Filters Strip */}
      <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-5 rounded-3xl flex flex-col xl:flex-row gap-4 items-center shadow-[0_0_30px_rgba(0,0,0,0.3)]">
        <div className="relative flex-1 w-full">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search leads by name, email, company, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-medium focus:outline-none focus:border-purple-500/50 text-white placeholder-gray-400 transition"
          />
        </div>

        <div className="flex flex-wrap gap-3 w-full xl:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 xl:flex-initial px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-semibold text-white cursor-pointer focus:outline-none focus:border-purple-500/50 appearance-none"
          >
            <option value="All" className="text-black">All Statuses</option>
            {statusOptions.map(opt => <option key={opt} value={opt} className="text-black">{opt}</option>)}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="flex-1 xl:flex-initial px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-semibold text-white cursor-pointer focus:outline-none focus:border-purple-500/50 appearance-none"
          >
            <option value="All" className="text-black">All Priorities</option>
            {priorityOptions.map(opt => <option key={opt} value={opt} className="text-black">{opt}</option>)}
          </select>

          <select
            value={industryFilter}
            onChange={(e) => setIndustryFilter(e.target.value)}
            className="flex-1 xl:flex-initial px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-semibold text-white cursor-pointer focus:outline-none focus:border-purple-500/50 appearance-none"
          >
            <option value="All" className="text-black">All Industries</option>
            {industryOptions.map(opt => <option key={opt} value={opt} className="text-black">{opt}</option>)}
          </select>

          <div className="flex bg-white/5 border border-white/10 rounded-2xl overflow-hidden p-1.5 gap-1">
            <button 
              onClick={() => setViewMode('kanban')}
              className={`p-2 rounded-xl transition-all duration-300 ${viewMode === 'kanban' ? 'bg-purple-500/30 text-purple-200 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-xl transition-all duration-300 ${viewMode === 'list' ? 'bg-purple-500/30 text-purple-200 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={handleExportLeads}
            className="p-3 rounded-2xl border border-white/10 bg-white/5 text-gray-300 hover:text-white hover:bg-white/10 transition flex items-center justify-center"
            title="Export CSV"
          >
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      {filteredLeads.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-20 bg-white/5 backdrop-blur-2xl rounded-3xl border border-dashed border-white/20 text-gray-400 font-medium space-y-4 shadow-[0_0_30px_rgba(0,0,0,0.2)]"
        >
          <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto shadow-inner">
            <Sparkles className="w-8 h-8 text-purple-400/50" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-white mb-2">No leads match filters</h4>
            <p className="text-sm text-gray-400 max-w-sm mx-auto leading-relaxed">
              Try modifying your text query or adjusting status, priority, and industry filters to find what you're looking for.
            </p>
          </div>
        </motion.div>
      ) : viewMode === 'kanban' ? (
        /* KANBAN BOARD VIEW */
        <div className="flex gap-6 overflow-x-auto pb-8 hide-scrollbar snap-x">
          {statusOptions.map(status => (
            <div key={status} className="flex-shrink-0 w-[340px] bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-4 snap-start flex flex-col max-h-[850px] shadow-[0_0_30px_rgba(0,0,0,0.3)]">
              <div className="flex items-center justify-between mb-5 px-3">
                <h3 className="font-bold text-sm text-white uppercase tracking-widest">{status}</h3>
                <span className="text-xs font-bold bg-white/10 px-3 py-1 rounded-full text-purple-200 border border-white/5 shadow-inner">
                  {groupedLeads[status].length}
                </span>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 hide-scrollbar">
                <AnimatePresence>
                  {groupedLeads[status].map(lead => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                      key={lead.id}
                      onClick={() => setSelectedLead(lead)}
                      className={`bg-white/5 backdrop-blur-md border p-5 rounded-2xl cursor-pointer hover:bg-white/10 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all group relative overflow-hidden ${selectedLead?.id === lead.id ? 'border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.3)]' : 'border-white/10'}`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-[10px] font-mono font-black text-gray-500 uppercase tracking-widest bg-white/5 px-2 py-1 rounded-md">{lead.lead_id}</span>
                        <div className="relative dropdown-container">
                          <select 
                            className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10"
                            title="Change Status"
                            value={lead.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              e.stopPropagation();
                              if (handleUpdateLeadField) {
                                handleUpdateLeadField(lead.lead_id, 'status', e.target.value);
                              }
                            }}
                          >
                            {statusOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                          </select>
                          <button className="text-gray-500 group-hover:text-white transition-colors p-1 bg-white/5 rounded-md border border-white/5 pointer-events-none">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      <h4 className="font-bold text-base text-white leading-tight mb-2 pr-4">{lead.name}</h4>
                      <p className="text-xs text-gray-400 mb-4 line-clamp-2 leading-relaxed">{lead.description || lead.service_required}</p>
                      
                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                        <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full border ${
                          lead.priority === 'Urgent' ? 'bg-red-500/20 border-red-500/40 text-red-300' :
                          lead.priority === 'High' ? 'bg-orange-500/20 border-orange-500/40 text-orange-300' :
                          'bg-white/10 border-white/10 text-gray-300'
                        }`}>
                          {lead.priority}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenDetailView(lead.lead_id);
                          }}
                          className="text-[10px] font-bold text-purple-400 hover:text-purple-300 transition flex items-center gap-1 uppercase tracking-widest bg-purple-500/10 px-3 py-1.5 rounded-full border border-purple-500/20"
                        >
                          Open <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {groupedLeads[status].length === 0 && (
                  <div className="py-12 text-center text-xs font-semibold text-gray-500 border border-dashed border-white/10 rounded-2xl bg-white/5">
                    No leads in {status}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="space-y-4">
          <AnimatePresence>
            {filteredLeads.map((lead) => {
              const isSelected = selectedLead?.id === lead.id;
              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  key={lead.id}
                  onClick={() => setSelectedLead(lead)}
                  className={`bg-white/5 backdrop-blur-2xl p-6 rounded-3xl border-l-4 transition-all duration-300 cursor-pointer flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.2)] hover:bg-white/10 hover:shadow-[0_8px_30px_rgb(0,0,0,0.3)] ${
                    isSelected ? 'border-l-purple-500 bg-white/10' : 'border-l-white/20 border-y-white/5 border-r-white/5'
                  }`}
                >
                  <div className="space-y-3 flex-1 text-left">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-[11px] font-mono font-black text-gray-400 bg-white/5 px-2 py-1 rounded-md uppercase tracking-widest">{lead.lead_id}</span>
                      <h3 className="font-bold text-base text-white">{lead.name}</h3>

                      <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full border ${getStatusColor(lead.status)}`}>
                        {lead.status}
                      </span>

                      <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full border ${
                        lead.priority === 'Urgent' ? 'bg-red-500/20 border-red-500/40 text-red-300' :
                        lead.priority === 'High' ? 'bg-orange-500/20 border-orange-500/40 text-orange-300' :
                        'bg-white/10 border-white/10 text-gray-300'
                      }`}>
                        {lead.priority}
                      </span>
                    </div>

                    <p className="text-sm text-gray-400 font-medium line-clamp-2 leading-relaxed">
                      {lead.description}
                    </p>

                    <div className="flex flex-wrap gap-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest bg-white/5 p-3 rounded-xl border border-white/5">
                      <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>{lead.service_required}</span>
                      <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>{lead.industry || 'Other'}</span>
                      <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>{lead.budget}</span>
                      <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>{new Date(lead.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
                    {handleUpdateLeadField && (
                       <select 
                         className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-white cursor-pointer focus:outline-none appearance-none hover:bg-white/10 transition"
                         value={lead.status}
                         onClick={(e) => e.stopPropagation()}
                         onChange={(e) => {
                           e.stopPropagation();
                           handleUpdateLeadField(lead.lead_id, 'status', e.target.value);
                         }}
                       >
                         {statusOptions.map(opt => <option key={opt} value={opt} className="text-black">{opt}</option>)}
                       </select>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDetailView(lead.lead_id);
                      }}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold text-xs uppercase tracking-widest hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition cursor-pointer flex items-center gap-2"
                    >
                      Open <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
