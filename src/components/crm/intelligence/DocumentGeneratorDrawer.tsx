"use client";

import React from 'react';
import { X, FileText, CheckCircle2, Copy, Download, Loader2, Sparkles, Building, Briefcase, FileSignature, RefreshCcw } from 'lucide-react';

export default function DocumentGeneratorDrawer(props: any) {
  const {
    selectedDocument, setSelectedDocument,
    selectedResearch,
    editDocValue, setEditDocValue, editDocStatus, setEditDocStatus, editDocNotes, setEditDocNotes,
    editSecSummary, setEditSecSummary, editSecChallenges, setEditSecChallenges, editSecObjectives, setEditSecObjectives,
    editSecSolution, setEditSecSolution, editSecScope, setEditSecScope, editSecModules, setEditSecModules,
    editSecDeliverables, setEditSecDeliverables, editSecTechStack, setEditSecTechStack, editSecTimeline, setEditSecTimeline,
    editSecMilestones, setEditSecMilestones, editSecSupport, setEditSecSupport, editSecMaintenance, setEditSecMaintenance,
    editSecAssumptions, setEditSecAssumptions, editSecExclusions, setEditSecExclusions, editSecWhyWebFarm, setEditSecWhyWebFarm,
    editSecNextSteps, setEditSecNextSteps,
    editInvBillTo, setEditInvBillTo, editInvDate, setEditInvDate, editInvTerms, setEditInvTerms,
    editInvLineItems, setEditInvLineItems, editInvNotes, setEditInvNotes,
    editQuotValid, setEditQuotValid, editQuotScope, setEditQuotScope, editQuotBreakdown, setEditQuotBreakdown, editQuotNotes, setEditQuotNotes,
    editCapCompetencies, setEditCapCompetencies, editCapPerformance, setEditCapPerformance, editCapDifferentiators, setEditCapDifferentiators,
    handleDownloadDoc, generateDocumentContext, isGeneratingDoc,
    handleUpdateDocumentContent,
    editProfMission, setEditProfMission,
    editProfStory, setEditProfStory,
    editProfMilestones, setEditProfMilestones,
    researches
  } = props;

  return (
    <>
      {selectedDocument && (
                <div className="p-6 bg-[var(--card)]/90 border border-[var(--border)] rounded-3xl space-y-6 text-left animate-fade-in">
                  
                  <div className="flex justify-between items-center border-b border-white/5 pb-3">
                    <div>
                      <h4 className="font-display font-black text-sm text-white">Document Builder: {selectedDocument.document_number} (V{selectedDocument.version})</h4>
                      <p className="text-[10px] text-[var(--color-text-secondary)] mt-0.5">Customize properties and export print-ready PDFs.</p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => window.print()}
                        className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Print / Export
                      </button>
                      <button
                        onClick={handleUpdateDocumentContent}
                        className="px-3 py-1.5 rounded-lg bg-purple-500 hover:bg-purple-600 text-white text-xs font-bold transition cursor-pointer"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>

                  {/* Settings Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold text-[var(--color-text-secondary)]">
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase tracking-wider text-white">Estimate Deal Value ($USD)</label>
                      <input
                        type="number"
                        value={editDocValue} onChange={e => setEditDocValue(parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase tracking-wider text-white">Progress State</label>
                      <select
                        value={editDocStatus} onChange={e => setEditDocStatus(e.target.value as any)}
                        className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white cursor-pointer focus:outline-none"
                      >
                        <option value="Draft">Draft</option>
                        <option value="Internal Review">Internal Review</option>
                        <option value="Ready">Ready</option>
                        <option value="Shared">Shared</option>
                        <option value="Accepted">Accepted</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Expired">Expired</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase tracking-wider text-white">Revision / Client Notes</label>
                      <input
                        type="text" placeholder="Internal revision comments..."
                        value={editDocNotes} onChange={e => setEditDocNotes(e.target.value)}
                        className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* DYNAMIC FORM BLOCKS ACCORDING TO DOCUMENT TYPE (Document Engine Optimization) */}
                  <div className="space-y-4 pt-4 border-t border-white/5 text-xs">
                    
                    {/* INVOICE FORM */}
                    {selectedDocument.document_type === 'Invoice' && (
                      <div className="space-y-3 font-semibold text-[var(--color-text-secondary)]">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase tracking-wider text-white">Bill To Customer</label>
                            <input type="text" value={editInvBillTo} onChange={e => setEditInvBillTo(e.target.value)} className="w-full px-3 py-2 bg-black/25 border border-white/5 rounded-lg text-white focus:outline-none" />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase tracking-wider text-white">Invoice Date</label>
                            <input type="text" value={editInvDate} onChange={e => setEditInvDate(e.target.value)} className="w-full px-3 py-2 bg-black/25 border border-white/5 rounded-lg text-white focus:outline-none" />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase tracking-wider text-white">Payment Terms</label>
                            <input type="text" value={editInvTerms} onChange={e => setEditInvTerms(e.target.value)} className="w-full px-3 py-2 bg-black/25 border border-white/5 rounded-lg text-white focus:outline-none" />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Invoice Line Items</label>
                          <textarea rows={3} value={editInvLineItems} onChange={e => setEditInvLineItems(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Payment Instructions / Notes</label>
                          <input type="text" value={editInvNotes} onChange={e => setEditInvNotes(e.target.value)} className="w-full px-3 py-2 bg-black/25 border border-white/5 rounded-lg text-white focus:outline-none" />
                        </div>
                      </div>
                    )}

                    {/* QUOTATION FORM */}
                    {selectedDocument.document_type === 'Quotation' && (
                      <div className="space-y-3 font-semibold text-[var(--color-text-secondary)]">
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Valid Until</label>
                          <input type="text" value={editQuotValid} onChange={e => setEditQuotValid(e.target.value)} className="w-full px-3 py-2 bg-black/25 border border-white/5 rounded-lg text-white focus:outline-none" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Estimated Scope Outline</label>
                          <textarea rows={2} value={editQuotScope} onChange={e => setEditQuotScope(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Pricing Breakdown</label>
                          <textarea rows={3} value={editQuotBreakdown} onChange={e => setEditQuotBreakdown(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Additional Notes</label>
                          <input type="text" value={editQuotNotes} onChange={e => setEditQuotNotes(e.target.value)} className="w-full px-3 py-2 bg-black/25 border border-white/5 rounded-lg text-white focus:outline-none" />
                        </div>
                      </div>
                    )}

                    {/* CAPABILITY STATEMENT FORM */}
                    {selectedDocument.document_type === 'Capability Statement' && (
                      <div className="space-y-3 font-semibold text-[var(--color-text-secondary)]">
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Core Competencies</label>
                          <textarea rows={3} value={editCapCompetencies} onChange={e => setEditCapCompetencies(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Past Performance Record</label>
                          <textarea rows={3} value={editCapPerformance} onChange={e => setEditCapPerformance(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Company Differentiators</label>
                          <textarea rows={2} value={editCapDifferentiators} onChange={e => setEditCapDifferentiators(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                        </div>
                      </div>
                    )}

                    {/* COMPANY PROFILE FORM */}
                    {selectedDocument.document_type === 'Company Profile' && (
                      <div className="space-y-3 font-semibold text-[var(--color-text-secondary)]">
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Mission Statement</label>
                          <textarea rows={2} value={editProfMission} onChange={e => setEditProfMission(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Founder Story & Vision</label>
                          <textarea rows={3} value={editProfStory} onChange={e => setEditProfStory(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider text-white">Key Milestones</label>
                          <textarea rows={2} value={editProfMilestones} onChange={e => setEditProfMilestones(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                        </div>
                      </div>
                    )}

                    {/* PROPOSAL / SOW / CONTRACT FORM */}
                    {(selectedDocument.document_type === 'Proposal' || selectedDocument.document_type === 'SOW' || selectedDocument.document_type === 'Contract') && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">1. Executive Summary</label>
                            <textarea rows={2} value={editSecSummary} onChange={e => setEditSecSummary(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">2. Client Challenges</label>
                            <textarea rows={2} value={editSecChallenges} onChange={e => setEditSecChallenges(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">3. Business Objectives</label>
                            <textarea rows={2} value={editSecObjectives} onChange={e => setEditSecObjectives(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">4. Proposed Solution</label>
                            <textarea rows={2} value={editSecSolution} onChange={e => setEditSecSolution(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">5. Project Scope</label>
                            <textarea rows={2} value={editSecScope} onChange={e => setEditSecScope(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">6. Modules</label>
                            <textarea rows={2} value={editSecModules} onChange={e => setEditSecModules(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">7. Deliverables</label>
                            <textarea rows={2} value={editSecDeliverables} onChange={e => setEditSecDeliverables(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">8. Technology Stack</label>
                            <textarea rows={2} value={editSecTechStack} onChange={e => setEditSecTechStack(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">9. Project Timeline</label>
                            <textarea rows={2} value={editSecTimeline} onChange={e => setEditSecTimeline(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">10. Milestones</label>
                            <textarea rows={2} value={editSecMilestones} onChange={e => setEditSecMilestones(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">11. Support</label>
                            <textarea rows={2} value={editSecSupport} onChange={e => setEditSecSupport(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">12. Maintenance</label>
                            <textarea rows={2} value={editSecMaintenance} onChange={e => setEditSecMaintenance(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">13. Assumptions</label>
                            <textarea rows={2} value={editSecAssumptions} onChange={e => setEditSecAssumptions(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">14. Exclusions</label>
                            <textarea rows={2} value={editSecExclusions} onChange={e => setEditSecExclusions(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">15. Why WebFarm</label>
                            <textarea rows={2} value={editSecWhyWebFarm} onChange={e => setEditSecWhyWebFarm(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                          <div className="space-y-1">
                            <label className="font-mono text-[9px] uppercase tracking-wider text-purple-300 font-bold block">16. Next Steps</label>
                            <textarea rows={2} value={editSecNextSteps} onChange={e => setEditSecNextSteps(e.target.value)} className="w-full p-2 bg-black/25 border border-white/5 rounded-lg text-white" />
                          </div>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* PRINTABLE A4 LAYOUT PREVIEW (Branding Cover & Customized templates) */}
                  <div className="hidden print:block text-black bg-white p-12 min-h-[297mm] w-[210mm] border border-gray-200 space-y-8 font-sans">
                    <div className="text-center py-20 space-y-4">
                      <h1 className="text-4xl font-extrabold tracking-tight text-blue-900">WEBFARM TECHNOLOGY</h1>
                      <p className="text-sm font-semibold tracking-wider text-gray-500 uppercase">Premium Enterprise Systems</p>
                      
                      <div className="pt-16 max-w-md mx-auto border-t border-gray-100 space-y-2">
                        <h2 className="text-2xl font-bold text-gray-800">{selectedDocument.document_type.toUpperCase()} DOCUMENT</h2>
                        <p className="text-xs text-gray-500">Doc Number: {selectedDocument.document_number} V{selectedDocument.version}</p>
                        <p className="text-xs text-gray-500">Target Customer: {researches.find((r: any) => r.id === selectedDocument.company_research_id)?.company_name}</p>
                      </div>
                    </div>

                    <div className="space-y-4 text-xs leading-relaxed text-gray-700">
                      {selectedDocument.document_type === 'Invoice' ? (
                        <>
                          <p><strong>Bill To:</strong> {editInvBillTo}</p>
                          <p><strong>Invoice Date:</strong> {editInvDate} • <strong>Terms:</strong> {editInvTerms}</p>
                          <div className="whitespace-pre-wrap border bg-gray-50 p-4 rounded mt-4"><strong>Line Items:</strong>\n{editInvLineItems}</div>
                        </>
                      ) : selectedDocument.document_type === 'Quotation' ? (
                        <>
                          <p><strong>Valid Until:</strong> {editQuotValid}</p>
                          <p><strong>Estimated Scope:</strong> {editQuotScope}</p>
                          <div className="whitespace-pre-wrap border bg-gray-50 p-4 rounded mt-4"><strong>Pricing breakdown:</strong>\n{editQuotBreakdown}</div>
                        </>
                      ) : selectedDocument.document_type === 'Capability Statement' ? (
                        <>
                          <p><strong>Core Competencies:</strong> {editCapCompetencies}</p>
                          <p><strong>Past Performance:</strong> {editCapPerformance}</p>
                        </>
                      ) : selectedDocument.document_type === 'Company Profile' ? (
                        <>
                          <p><strong>Mission Statement:</strong> {editProfMission}</p>
                          <p><strong>Founder Story:</strong> {editProfStory}</p>
                        </>
                      ) : (
                        <>
                          <div><h3 className="font-bold text-blue-900 uppercase">1. Executive Summary</h3><p>{editSecSummary}</p></div>
                          <div><h3 className="font-bold text-blue-900 uppercase">2. Proposed Solution</h3><p>{editSecSolution}</p></div>
                          <div><h3 className="font-bold text-blue-900 uppercase">3. Deliverables</h3><p>{editSecDeliverables}</p></div>
                          <div><h3 className="font-bold text-blue-900 uppercase">4. Tech Stack</h3><p>{editSecTechStack}</p></div>
                        </>
                      )}
                      
                      <div className="pt-8 border-t">
                        <p className="font-bold text-green-600 font-mono">Total Estimated Value: ${editDocValue.toLocaleString()} USD</p>
                      </div>
                    </div>
                  </div>

                </div>
              )}
    </>
  );
}
