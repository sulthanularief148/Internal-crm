"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, FileText, Globe, Compass, MessageSquare, 
  Terminal, Laptop, Users, Layers, Activity, ChevronRight, ExternalLink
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

export default function CrmLeadDetailView({
  lead,
  currentUser,
  updatingLead,
  onBack,
  handleUpdateLeadField,
  handleAddNote,
  newNote,
  setNewNote,
  statusOptions,
  priorityOptions,
  executivesList
}: CrmLeadDetailViewProps) {
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'project' | 'notes' | 'history'>('project');

  // Parse notes thread
  const parseNotesThread = (notesString: string | undefined | null) => {
    if (!notesString) return [];
    try {
      const parsed = JSON.parse(notesString);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {
      return [{
        id: 'legacy',
        author: 'System',
        role: 'Admin',
        text: notesString,
        timestamp: lead.created_at
      }];
    }
    return [];
  };

  const notesList = parseNotesThread(lead.internal_notes);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 100 } }
  };

  const parseActivity = () => {
    try {
      return JSON.parse(lead.activity_history || '[]');
    } catch {
      return [];
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 text-left"
    >
      
      {/* Back Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-white/10">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-3 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition shadow-inner"
          >
            <ArrowLeft className="w-5 h-5 text-gray-300" />
          </button>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono font-black text-purple-400 uppercase tracking-widest bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20">{lead.lead_id}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[9px] font-bold uppercase text-emerald-400 tracking-widest">Active Workspace</span>
            </div>
            <h3 className="font-black text-3xl text-white tracking-tight">{lead.name}</h3>
          </div>
        </div>

        {/* Core Controls */}
        <div className="flex flex-wrap gap-3 items-center">
          <select
            disabled={updatingLead}
            value={lead.status}
            onChange={(e) => handleUpdateLeadField({ status: e.target.value })}
            className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white cursor-pointer focus:outline-none focus:border-purple-500/50 appearance-none hover:bg-white/10 transition"
          >
            {statusOptions.map(opt => <option key={opt} value={opt} className="text-black">{opt}</option>)}
          </select>

          <select
            disabled={updatingLead}
            value={lead.priority}
            onChange={(e) => handleUpdateLeadField({ priority: e.target.value })}
            className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white cursor-pointer focus:outline-none focus:border-purple-500/50 appearance-none hover:bg-white/10 transition"
          >
            {priorityOptions.map(opt => <option key={opt} value={opt} className="text-black">{opt}</option>)}
          </select>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* SIDEBAR: Profiles & Telemetry */}
        <motion.div variants={itemVariants} className="lg:col-span-4 space-y-6">
          
          {/* Client profile */}
          <div className="bg-white/5 backdrop-blur-3xl p-6 rounded-[30px] border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.2)]">
            <div className="flex items-center gap-3 pb-4 border-b border-white/10 mb-4">
              <div className="p-2 bg-blue-500/20 rounded-xl text-blue-400 border border-blue-500/20"><Users className="w-5 h-5" /></div>
              <h4 className="text-sm font-black uppercase text-white tracking-widest">Client Profile</h4>
            </div>
            <div className="space-y-4 text-xs font-medium text-gray-300">
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-gray-500 uppercase tracking-widest font-bold text-[10px]">Email</span>
                <a href={`mailto:${lead.email}`} className="text-blue-400 hover:text-blue-300 truncate max-w-[180px] font-bold">{lead.email}</a>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-gray-500 uppercase tracking-widest font-bold text-[10px]">Phone</span>
                <span className="text-white font-bold">{lead.phone || 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-gray-500 uppercase tracking-widest font-bold text-[10px]">Country</span>
                <span className="text-white font-bold">{lead.country_code ? `(${lead.country_code}) ` : ''}{lead.country || 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 uppercase tracking-widest font-bold text-[10px]">Location</span>
                <span className="text-white font-bold">{lead.city ? `${lead.city}, ` : ''}{lead.state || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Company profile */}
          <div className="bg-white/5 backdrop-blur-3xl p-6 rounded-[30px] border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.2)]">
            <div className="flex items-center gap-3 pb-4 border-b border-white/10 mb-4">
              <div className="p-2 bg-purple-500/20 rounded-xl text-purple-400 border border-purple-500/20"><Layers className="w-5 h-5" /></div>
              <h4 className="text-sm font-black uppercase text-white tracking-widest">Company Info</h4>
            </div>
            <div className="space-y-4 text-xs font-medium text-gray-300">
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-gray-500 uppercase tracking-widest font-bold text-[10px]">Company</span>
                <span className="text-white font-bold">{lead.company_name || 'Individual Client'}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-gray-500 uppercase tracking-widest font-bold text-[10px]">Industry</span>
                <span className="text-white font-bold">{lead.industry || 'Other'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 uppercase tracking-widest font-bold text-[10px]">Company Size</span>
                <span className="text-white font-bold">{lead.company_size || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Telemetry and Security Logs */}
          <div className="bg-white/5 backdrop-blur-3xl p-6 rounded-[30px] border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.2)] font-mono">
            <div className="flex items-center gap-3 pb-4 border-b border-white/10 mb-4 text-white">
              <div className="p-2 bg-cyan-500/20 rounded-xl text-cyan-400 border border-cyan-500/20"><Terminal className="w-5 h-5" /></div>
              <h4 className="text-sm font-black uppercase tracking-widest">// Telemetry</h4>
            </div>
            <div className="space-y-2 text-[10px] text-gray-400">
              <div className="flex justify-between"><span>IP Address:</span><span className="text-white">{lead.ip_address || 'Unknown'}</span></div>
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><Laptop className="w-3 h-3" /> Device:</span>
                <span className="text-white">{lead.device || 'Desktop'} ({lead.browser || 'Unknown'})</span>
              </div>
              <div className="flex justify-between"><span>Registered:</span><span className="text-white">{new Date(lead.created_at).toLocaleString()}</span></div>
              {lead.user_country && <div className="flex justify-between"><span>Geo Country:</span><span className="text-white">{lead.user_country}</span></div>}
            </div>
          </div>
        </motion.div>

        {/* WORKSPACE: Tabs for Scoping / Collaboration / Comms / Invoices */}
        <motion.div variants={itemVariants} className="lg:col-span-8 space-y-6">
          
          {/* Workspace Tabs Header */}
          <div className="flex gap-2 p-1.5 bg-white/5 backdrop-blur-3xl border border-white/10 rounded-2xl w-full shadow-[0_0_30px_rgba(0,0,0,0.2)]">
            <button
              onClick={() => setActiveWorkspaceTab('project')}
              className={`flex-1 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                activeWorkspaceTab === 'project' ? 'bg-purple-500/30 text-purple-200 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Project Details
            </button>
            <button
              onClick={() => setActiveWorkspaceTab('notes')}
              className={`flex-1 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                activeWorkspaceTab === 'notes' ? 'bg-blue-500/30 text-blue-200 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Notes ({notesList.length})
            </button>
            <button
              onClick={() => setActiveWorkspaceTab('history')}
              className={`flex-1 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                activeWorkspaceTab === 'history' ? 'bg-emerald-500/30 text-emerald-200 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Activity Timeline
            </button>
          </div>

          <AnimatePresence mode="wait">
            {/* Tab 1: Project Details */}
            {activeWorkspaceTab === 'project' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                key="project"
                className="bg-white/5 backdrop-blur-3xl p-8 rounded-[40px] border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.3)] space-y-8"
              >
                <div className="space-y-3">
                  <span className="text-[10px] font-mono font-bold text-purple-400 uppercase tracking-widest block">// Scope of Service required</span>
                  <h4 className="text-2xl font-black text-white">{lead.service_required}</h4>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-5 bg-white/5 rounded-2xl border border-white/10 text-xs shadow-inner">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest block">Target Budget</span>
                    <span className="font-black text-emerald-400 mt-2 block text-sm">{lead.budget}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest block">Timeline Scope</span>
                    <span className="font-bold text-white mt-2 block text-sm">{lead.preferred_timeline || 'ASAP'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest block">Job Title</span>
                    <span className="font-bold text-white mt-2 block text-sm truncate">{lead.job_title || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest block">Executive</span>
                    <div className="mt-1.5 flex items-center">
                      {currentUser?.role === 'Developer' ? (
                        <span className="font-bold text-blue-400 text-sm">{lead.assigned_executive || 'Unassigned'}</span>
                      ) : (
                        <select
                          disabled={updatingLead}
                          value={lead.assigned_executive || 'Unassigned'}
                          onChange={(e) => handleUpdateLeadField({ assigned_executive: e.target.value })}
                          className="px-3 py-1.5 rounded-lg border text-xs font-bold bg-white/10 border-white/20 text-white cursor-pointer appearance-none hover:bg-white/20 transition"
                        >
                          {executivesList.map(opt => <option key={opt} value={opt} className="text-black">{opt}</option>)}
                        </select>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <span className="text-[10px] font-mono font-bold text-purple-400 uppercase tracking-widest block">// Target Goals & Scope Details</span>
                  <div className="p-6 bg-white/5 border border-white/10 rounded-3xl text-sm font-medium text-gray-300 whitespace-pre-wrap leading-relaxed shadow-inner">
                    {lead.description}
                  </div>
                </div>

                {/* Scope Assets */}
                {(lead.document_url || lead.images_url || lead.wireframes_url) ? (
                  <div className="space-y-4">
                    <span className="text-[10px] font-mono font-bold text-purple-400 uppercase tracking-widest block">Client Uploads</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {lead.document_url && (
                        <a href={lead.document_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-4 rounded-2xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-xs text-blue-300 font-bold transition">
                          <div className="flex items-center gap-2">
                            <FileText className="w-5 h-5" />
                            <span>Scoping Doc</span>
                          </div>
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      {lead.images_url && (
                        <a href={lead.images_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-4 rounded-2xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-xs text-purple-300 font-bold transition">
                          <div className="flex items-center gap-2">
                            <Globe className="w-5 h-5" />
                            <span>References</span>
                          </div>
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      {lead.wireframes_url && (
                        <a href={lead.wireframes_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-4 rounded-2xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-xs text-cyan-300 font-bold transition">
                          <div className="flex items-center gap-2">
                            <Compass className="w-5 h-5" />
                            <span>Wireframes</span>
                          </div>
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-8 bg-white/5 border border-dashed border-white/20 rounded-3xl text-center text-sm text-gray-400 font-bold">
                    No reference documents uploaded by client.
                  </div>
                )}
              </motion.div>
            )}

            {/* Tab 2: Collaboration Thread */}
            {activeWorkspaceTab === 'notes' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                key="notes"
                className="bg-white/5 backdrop-blur-3xl p-8 rounded-[40px] border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.3)] space-y-6"
              >
                <h4 className="font-black text-lg text-white uppercase tracking-widest border-b border-white/10 pb-4">// Developer & Manager Notes</h4>
                
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 hide-scrollbar">
                  {notesList.length > 0 ? (
                    notesList.map((comment: any, idx: number) => (
                      <div key={comment.id || idx} className="p-5 rounded-2xl border border-white/10 bg-white/5 space-y-2 text-left shadow-inner">
                        <div className="flex justify-between items-center text-[10px] font-mono font-bold text-gray-500">
                          <span className="text-blue-400 uppercase tracking-widest">{comment.author} <span className="text-gray-600">({comment.role})</span></span>
                          <span>{new Date(comment.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-sm text-gray-200 font-medium whitespace-pre-wrap leading-relaxed">{comment.text}</p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-16 text-sm text-gray-500 italic border border-dashed border-white/20 rounded-3xl bg-white/5">
                      No team updates logged for this project scope yet.
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-4 border-t border-white/10">
                  <input
                    type="text"
                    placeholder="Add team comment or deployment update..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    className="flex-1 px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm font-medium focus:outline-none focus:border-blue-500/50 text-white placeholder-gray-500 transition"
                  />
                  <button
                    onClick={handleAddNote}
                    disabled={updatingLead || !newNote.trim()}
                    className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-sm uppercase tracking-widest rounded-2xl cursor-pointer disabled:opacity-50 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] transition"
                  >
                    Post Note
                  </button>
                </div>
              </motion.div>
            )}

            {/* Tab 3: Activity Log / History */}
            {activeWorkspaceTab === 'history' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                key="history"
                className="bg-white/5 backdrop-blur-3xl p-8 rounded-[40px] border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.3)] space-y-6"
              >
                <div className="flex justify-between items-center border-b border-white/10 pb-4">
                  <h4 className="font-black text-lg text-white uppercase tracking-widest">// Project Timeline Logs</h4>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-widest">
                    <Activity className="w-3.5 h-3.5" />
                    Tracking Live
                  </div>
                </div>
                
                <div className="space-y-6 max-h-[450px] overflow-y-auto pr-2 hide-scrollbar">
                  {parseActivity().length > 0 ? (
                    parseActivity().map((evt: any, idx: number) => (
                      <div key={idx} className="flex gap-4 text-xs items-start border-l border-white/20 pl-6 relative ml-3 text-left">
                        <span className="w-3 h-3 rounded-full bg-emerald-400 absolute left-[-6.5px] top-1 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                        <div className="space-y-1.5">
                          <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest block">{new Date(evt.timestamp).toLocaleString()}</span>
                          <span className="font-bold text-gray-200 block text-sm">{evt.action}</span>
                          <span className="text-[10px] text-purple-400 font-mono font-bold block bg-purple-500/10 px-2 py-0.5 rounded inline-block border border-purple-500/20">Executive: {evt.executive}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-16 text-sm text-gray-500 font-medium border border-dashed border-white/20 rounded-3xl bg-white/5">
                      No automated activity logged yet. 
                      <br/>
                      <span className="text-xs text-gray-600 mt-2 block">System will track all status and executive changes.</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </motion.div>

      </div>

    </motion.div>
  );
}
