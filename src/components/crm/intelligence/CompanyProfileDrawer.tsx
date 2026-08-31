"use client";

import React from 'react';
import { X, Building, CheckCircle2, ChevronRight, Activity, Globe, MapPin, 
  Users, Mail, Phone, ExternalLink, RefreshCcw, DollarSign, Target, Plus, Download, Shield, Cpu } from 'lucide-react';

export default function CompanyProfileDrawer(props: any) {
  const {
    selectedResearch, setSelectedResearch,
    activeDetailTab, setActiveDetailTab,
    researchAudits, selectedResearchAudit, handleRunCompanyAudit,
    contactsList, setContactsList,
    contactName, setContactName,
    contactDesignation, setContactDesignation,
    contactEmail, setContactEmail,
    contactPhone, setContactPhone,
    contactLinkedin, setContactLinkedin,
    contactComm, setContactComm,
    contactNotes, setContactNotes,
    handleSaveContact, handleArchiveContact, handleUpdateLinkedinStage,
    communicationsList, setCommunicationsList,
    commType, setCommType,
    commSummary, setCommSummary,
    commOutcome, setCommOutcome,
    commNextAction, setCommNextAction,
    selectedContactForLog, setSelectedContactForLog,
    handleSaveCommunicationLog,
    meetingsList, setMeetingsList,
    meetingDate, setMeetingDate,
    meetingType, setMeetingType,
    meetingAttendees, setMeetingAttendees,
    meetingSummary, setMeetingSummary,
    meetingPainPoints, setMeetingPainPoints,
    meetingBudget, setMeetingBudget,
    meetingReqs, setMeetingReqs,
    meetingTimeline, setMeetingTimeline,
    meetingNextSteps, setMeetingNextSteps,
    meetingOutcome, setMeetingOutcome,
    selectedContactForMeeting, setSelectedContactForMeeting,
    handleSaveMeeting,
    documentsList, setDocumentsList,
    setSelectedDocument,
    isGeneratingDoc,
    isResearchAuditing, researchAuditProgress
  } = props;

  const linkedinStages = [
    'Connection Request', 'Accepted', 'Message Sent', 'Reply Received',
    'Follow-up 1', 'Follow-up 2', 'Meeting Requested', 'Meeting Scheduled', 'Proposal Shared', 'Closed'
  ];

  return (
    <>
      {selectedResearch && (
                <div className="p-6 bg-[var(--card)]/90 border border-[var(--border)] rounded-3xl space-y-6 text-left animate-fade-in">
                  
                  {/* Tab togglers inside Drawer */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setActiveDetailTab('profile')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase transition cursor-pointer ${activeDetailTab === 'profile' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'text-white bg-white/5'}`}
                      >
                        Company Profile
                      </button>
                      <button
                        onClick={() => setActiveDetailTab('decision-makers')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase transition cursor-pointer ${activeDetailTab === 'decision-makers' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'text-white bg-white/5'}`}
                      >
                        Decision Makers ({contactsList.filter((con: any) => con.company_research_id === selectedResearch.id && con.status === 'Active').length})
                      </button>
                      <button
                        onClick={() => setActiveDetailTab('outreach')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase transition cursor-pointer ${activeDetailTab === 'outreach' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'text-white bg-white/5'}`}
                      >
                        Outreach Logs & Meetings
                      </button>
                    </div>

                    <button
                      onClick={() => setSelectedResearch(null)}
                      className="px-3 py-1.5 rounded-lg text-xs text-white bg-white/5 hover:bg-white/10"
                    >
                      Close Panel
                    </button>
                  </div>

                  {/* DETAIL TAB 1: PROFILE */}
                  {activeDetailTab === 'profile' && (
                    <div className="space-y-6">
                      
                      <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/10">
                        <div>
                          <h4 className="font-display font-black text-sm text-white">Diagnostic Site crawler</h4>
                          <p className="text-[11px] text-[var(--color-text-secondary)] mt-1">Audit Branding, SEO, Mobile viewport parameters, and load speeds.</p>
                        </div>
                        <button
                          onClick={() => handleRunCompanyAudit(selectedResearch)}
                          disabled={isResearchAuditing}
                          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#8b5cf6] text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md"
                        >
                          <Cpu className="w-4 h-4" /> Run Website Audit
                        </button>
                      </div>

                      {selectedResearchAudit ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3">
                            <span className="text-[10px] font-mono text-[var(--color-text-secondary)] block">Overall compliance score</span>
                            <span className="text-3xl font-display font-black text-white font-mono">{selectedResearchAudit.score}%</span>
                            
                            <div className="space-y-1.5 pt-2 text-[11px] font-semibold text-[var(--color-text-secondary)]">
                              <div className="flex justify-between"><span>Branding Check</span><span className="text-white font-mono">{selectedResearchAudit.branding}/100</span></div>
                              <div className="flex justify-between"><span>UX Score</span><span className="text-white font-mono">{selectedResearchAudit.ux}/100</span></div>
                              <div className="flex justify-between"><span>SEO Infrastructure</span><span className="text-white font-mono">{selectedResearchAudit.seo}/100</span></div>
                              <div className="flex justify-between"><span>Security Audit</span><span className="text-white font-mono">{selectedResearchAudit.security}/100</span></div>
                            </div>
                          </div>

                          <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-2 text-xs">
                            <span className="text-[10px] font-mono text-[var(--color-text-secondary)] block font-bold">AI Executive Summary</span>
                            <p className="leading-relaxed text-[var(--color-text-secondary)]/90 font-medium truncate-multiline">
                              {selectedResearchAudit.summary}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-[var(--color-text-secondary)] italic">No diagnostics crawled. Run audit from above.</p>
                      )}

                    </div>
                  )}

                  {/* DETAIL TAB 2: DECISION MAKERS */}
                  {activeDetailTab === 'decision-makers' && (
                    <div className="space-y-6">
                      
                      <form onSubmit={handleSaveContact} className="p-5 bg-white/5 border border-white/10 rounded-2xl grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold text-[var(--color-text-secondary)]">
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Full Name *</label>
                          <input
                            type="text" required placeholder="e.g. John Doe"
                            value={contactName} onChange={e => setContactName(e.target.value)}
                            className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-purple-500 text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Designation Role *</label>
                          <select
                            value={contactDesignation} onChange={e => setContactDesignation(e.target.value)}
                            className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl focus:outline-none text-white cursor-pointer"
                          >
                            <option value="">Select Role</option>
                            <option value="Founder">Founder</option>
                            <option value="Co-Founder">Co-Founder</option>
                            <option value="CEO">CEO</option>
                            <option value="Managing Director">Managing Director</option>
                            <option value="Director">Director</option>
                            <option value="CTO">CTO</option>
                            <option value="Operations Manager">Operations Manager</option>
                            <option value="Business Development Manager">Business Development Manager</option>
                            <option value="General Manager">General Manager</option>
                            <option value="Owner">Owner</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Preferred communication</label>
                          <select
                            value={contactComm} onChange={e => setContactComm(e.target.value as any)}
                            className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl focus:outline-none text-white cursor-pointer"
                          >
                            <option value="LinkedIn">LinkedIn Outreach</option>
                            <option value="Email">Direct Email</option>
                            <option value="WhatsApp">WhatsApp Chat</option>
                            <option value="Phone">Phone Calls</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Direct Email</label>
                          <input
                            type="email" placeholder="john@domain.com"
                            value={contactEmail} onChange={e => setContactEmail(e.target.value)}
                            className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-purple-500 text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">LinkedIn URL</label>
                          <input
                            type="text" placeholder="linkedin.com/in/johndoe"
                            value={contactLinkedin} onChange={e => setContactLinkedin(e.target.value)}
                            className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-purple-500 text-white"
                          />
                        </div>
                        <div className="pt-4 flex items-end">
                          <button
                            type="submit"
                            className="w-full py-2.5 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-bold cursor-pointer transition text-[11px]"
                          >
                            + Add Decision Maker
                          </button>
                        </div>
                      </form>

                      <div className="space-y-4">
                        {contactsList.filter((con: any) => con.company_research_id === selectedResearch.id && con.status === 'Active').map((c: any) => (
                          <div key={c.id} className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-4">
                            
                            <div className="flex justify-between items-start border-b border-white/5 pb-2">
                              <div>
                                <span className="font-bold text-white text-sm block">{c.full_name}</span>
                                <span className="text-[10px] text-purple-400 font-mono block mt-0.5">{c.designation} • Prefers: {c.pref_comm}</span>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleArchiveContact(c.id)}
                                  className="px-2 py-0.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[10px] rounded font-bold cursor-pointer"
                                >
                                  Archive contact
                                </button>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <span className="text-[9px] font-mono text-purple-300 font-bold uppercase tracking-wider">LinkedIn Outreach Stage Tracking</span>
                              
                              <div className="w-full overflow-x-auto pb-2">
                                <div className="flex gap-1.5 min-w-[700px]">
                                  {linkedinStages.map((stage) => {
                                    const isActive = c.linkedin_stage === stage;
                                    return (
                                      <button
                                        key={stage}
                                        onClick={() => handleUpdateLinkedinStage(c.id, stage as any)}
                                        className={`flex-1 px-2 py-1 rounded text-[9px] font-bold transition border cursor-pointer ${
                                          isActive 
                                            ? 'bg-purple-500 text-white border-purple-600 font-black shadow-md' 
                                            : 'bg-black/25 text-[var(--color-text-secondary)] border-white/5 hover:border-white/10'
                                        }`}
                                      >
                                        {stage}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>

                          </div>
                        ))}
                      </div>

                    </div>
                  )}

                  {/* DETAIL TAB 3: COMMUNICATIONS LOGS & MEETING OUTCOMES */}
                  {activeDetailTab === 'outreach' && (
                    <div className="space-y-6">
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        
                        <div className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-4">
                          <h5 className="font-display font-black text-xs text-white border-b border-white/5 pb-1">Log Outreach Activity</h5>
                          
                          <form onSubmit={handleSaveCommunicationLog} className="space-y-3 text-xs font-semibold text-[var(--color-text-secondary)]">
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-wider text-white">Select Decision Maker *</label>
                              <select
                                value={selectedContactForLog} onChange={e => setSelectedContactForLog(e.target.value)}
                                className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white cursor-pointer"
                                required
                              >
                                <option value="">Select Contact</option>
                                {contactsList.filter((con: any) => con.company_research_id === selectedResearch.id && con.status === 'Active').map((con: any) => (
                                  <option key={con.id} value={con.id}>{con.full_name} ({con.designation})</option>
                                ))}
                              </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase tracking-wider text-white">Interaction Type</label>
                                <select
                                  value={commType} onChange={e => setCommType(e.target.value as any)}
                                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white cursor-pointer"
                                >
                                  <option value="LinkedIn">LinkedIn Note</option>
                                  <option value="Email">Direct Email</option>
                                  <option value="WhatsApp">WhatsApp Chat</option>
                                  <option value="Phone Call">Phone Call</option>
                                  <option value="Video Meeting">Video Call</option>
                                  <option value="Internal Note">Internal note</option>
                                </select>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-wider text-white">Discussion Summary *</label>
                              <input
                                type="text" required placeholder="Brief summary of connection details..."
                                value={commSummary} onChange={e => setCommSummary(e.target.value)}
                                className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white focus:outline-none focus:border-purple-500"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase tracking-wider text-white">Outcome</label>
                                <input
                                  type="text" placeholder="e.g. Replied, scheduled call"
                                  value={commOutcome} onChange={e => setCommOutcome(e.target.value)}
                                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white focus:outline-none"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase tracking-wider text-white">Next Action Steps</label>
                                <input
                                  type="text" placeholder="e.g. Send proposal tomorrow"
                                  value={commNextAction} onChange={e => setCommNextAction(e.target.value)}
                                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white focus:outline-none"
                                />
                              </div>
                            </div>

                            <button
                              type="submit"
                              className="w-full py-2.5 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-bold cursor-pointer transition text-[11px]"
                            >
                              Log Outreach Activity
                            </button>
                          </form>
                        </div>

                        <div className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-4">
                          <h5 className="font-display font-black text-xs text-white border-b border-white/5 pb-1">Record Meeting Outcomes</h5>
                          
                          <form onSubmit={handleSaveMeeting} className="space-y-3 text-xs font-semibold text-[var(--color-text-secondary)]">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase tracking-wider text-white">Meeting Date *</label>
                                <input
                                  type="date" required
                                  value={meetingDate} onChange={e => setMeetingDate(e.target.value)}
                                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white focus:outline-none"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase tracking-wider text-white">Type</label>
                                <select
                                  value={meetingType} onChange={e => setMeetingType(e.target.value)}
                                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white cursor-pointer"
                                >
                                  <option value="Video Meeting">Video call (Zoom/Meet)</option>
                                  <option value="Phone Call">Audio Call</option>
                                  <option value="In-Person Meeting">In-Person discussion</option>
                                </select>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-wider text-white">Discussion Summary *</label>
                              <input
                                type="text" required placeholder="Core scoping notes..."
                                value={meetingSummary} onChange={e => setMeetingSummary(e.target.value)}
                                className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white focus:outline-none focus:border-purple-500"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase tracking-wider text-white">Key Requirements</label>
                                <input
                                  type="text" placeholder="Rebuild landing, CRM build..."
                                  value={meetingReqs} onChange={e => setMeetingReqs(e.target.value)}
                                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white focus:outline-none"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase tracking-wider text-white">Customer Pain Points</label>
                                <input
                                  type="text" placeholder="Slow load speed, poor UX leads..."
                                  value={meetingPainPoints} onChange={e => setMeetingPainPoints(e.target.value)}
                                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white focus:outline-none"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase tracking-wider text-white">Budget Notes</label>
                                <input
                                  type="text" placeholder="e.g. $5k - $10k scope limit"
                                  value={meetingBudget} onChange={e => setMeetingBudget(e.target.value)}
                                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white focus:outline-none"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase tracking-wider text-white">Expected Timeline</label>
                                <input
                                  type="text" placeholder="e.g. Launch in 6 weeks"
                                  value={meetingTimeline} onChange={e => setMeetingTimeline(e.target.value)}
                                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white focus:outline-none"
                                />
                              </div>
                            </div>

                            <button
                              type="submit"
                              className="w-full py-2.5 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-bold cursor-pointer transition text-[11px]"
                            >
                              Save Meeting outcomes
                            </button>
                          </form>
                        </div>

                      </div>

                      <div className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-4">
                        <h5 className="font-display font-black text-xs text-white border-b border-white/5 pb-1">Activity Log Feed</h5>
                        
                        {(() => {
                          const companyContactIds = contactsList.filter((con: any) => con.company_research_id === selectedResearch.id).map((con: any) => con.id);
                          const companyComms = communicationsList.filter((log: any) => companyContactIds.includes(log.contact_id));

                          return companyComms.length > 0 ? (
                            <div className="space-y-3 max-h-[300px] overflow-y-auto">
                              {companyComms.map((log: any) => {
                                const contactName = contactsList.find((con: any) => con.id === log.contact_id)?.full_name || 'Contact';
                                return (
                                  <div key={log.id} className="p-3 bg-black/20 border border-white/5 rounded-xl text-xs space-y-1">
                                    <div className="flex justify-between items-center text-[10px] text-[var(--color-text-secondary)]">
                                      <span className="font-bold text-white font-mono">{log.activity_type} • {contactName}</span>
                                      <span>{log.activity_date}</span>
                                    </div>
                                    <p className="text-white">{log.summary}</p>
                                    {log.outcome && <p className="text-[10px] text-green-400 font-mono"><span className="opacity-70">Outcome:</span> {log.outcome}</p>}
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="text-xs text-[var(--color-text-secondary)] italic text-center">No outreach logs logged for this company yet.</p>
                          );
                        })()}
                      </div>

                    </div>
                  )}

                </div>
              )}
    </>
  );
}
