"use client";

import React, { useState, useEffect } from 'react';
import { 
  FileText, Plus, Copy, Save, Trash2, Printer, CheckCircle2, 
  X, Briefcase, ChevronRight, Layers, Target, Clock, AlertTriangle, ChevronDown
} from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

interface SOW {
  id: number;
  company_research_id: number;
  sow_number: string;
  version: number;
  status: string;
  prepared_by: string;
  prepared_date: string;
  effective_date: string;
  proposal_id?: number;
  quotation_id?: number;
}

interface SOWSection {
  id?: number;
  sow_id?: number;
  section_title: string;
  content_text: string;
  sort_order: number;
}

interface SOWMilestone {
  id?: number;
  sow_id?: number;
  phase_name: string;
  description: string;
  duration: string;
  start_date: string;
  end_date: string;
  dependencies: string;
  completion_criteria: string;
  sort_order: number;
}

interface SOWTask {
  id?: number;
  milestone_id?: number;
  module_name: string;
  task_name: string;
  subtasks_json: string;
  estimated_hours: number;
  priority: string;
  status: string;
  owner: string;
  sort_order: number;
}

export default function CrmSowWorkspace({ token }: { token: string }) {
  const [sows, setSows] = useState<SOW[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Builder state
  const [selectedSow, setSelectedSow] = useState<SOW | null>(null);
  const [sections, setSections] = useState<SOWSection[]>([]);
  const [milestones, setMilestones] = useState<SOWMilestone[]>([]);
  
  // Dashboard Metrics
  const totalSow = sows.length;
  const draftSow = sows.filter(s => s.status === 'Draft').length;
  const approvedSow = sows.filter(s => s.status === 'Approved' || s.status === 'Signed').length;

  useEffect(() => {
    fetchSows();
  }, []);

  const fetchSows = async () => {
    try {
      setLoading(true);
      const res = await apiClient.fetch('/api/sow', { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.json();
      if (data.sows) setSows(data.sows);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSOW = async () => {
    const newSow = {
      company_research_id: 1, // Defaulting for demo if no company context is passed
      sow_number: `SOW-${Date.now().toString().slice(-6)}`,
      prepared_by: 'Admin'
    };
    
    try {
      const res = await apiClient.fetch('/api/sow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newSow)
      });
      const data = await res.json();
      if (data.success) {
        fetchSows();
        // pre-load standard sections
        loadTemplateSections(data.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadTemplateSections = async (sow_id: number) => {
    const template = [
      { section_title: '1. Project Overview', content_text: 'Briefly describe the project goals and high-level vision.', sort_order: 1 },
      { section_title: '2. Scope of Work', content_text: 'Define what is included in the project.', sort_order: 2 },
      { section_title: '3. Out of Scope', content_text: 'Explicitly state what is NOT included.', sort_order: 3 },
      { section_title: '4. Assumptions & Dependencies', content_text: 'List all project assumptions.', sort_order: 4 },
      { section_title: '5. Client Responsibilities', content_text: 'Define what the client must provide (e.g., assets, approvals).', sort_order: 5 },
      { section_title: '6. WebFarm Responsibilities', content_text: 'Define what WebFarm will deliver.', sort_order: 6 },
      { section_title: '7. Acceptance Criteria', content_text: 'How will the deliverables be validated?', sort_order: 7 },
      { section_title: '8. Support & Warranty', content_text: 'Post-launch support terms.', sort_order: 8 },
      { section_title: '9. Change Request Process', content_text: 'How changes to scope will be handled.', sort_order: 9 }
    ];

    for (const sec of template) {
      await apiClient.fetch('/api/sow-sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ sow_id, ...sec })
      });
    }
    
    // Auto open it
    const createdSow = await (await apiClient.fetch(`/api/sow?id=${sow_id}`, { headers: { 'Authorization': `Bearer ${token}` } })).json();
    handleOpenSow(createdSow.sow);
  };

  const handleOpenSow = async (sow: SOW) => {
    setSelectedSow(sow);
    // Fetch sections
    const secRes = await apiClient.fetch(`/api/sow-sections?sow_id=${sow.id}`, { headers: { 'Authorization': `Bearer ${token}` } });
    const secData = await secRes.json();
    setSections(secData.sections || []);

    // Fetch milestones
    const milRes = await apiClient.fetch(`/api/sow-milestones?sow_id=${sow.id}`, { headers: { 'Authorization': `Bearer ${token}` } });
    const milData = await milRes.json();
    setMilestones(milData.milestones || []);
  };

  const handleSaveSections = async () => {
    alert("In a full production environment, this would save each section block incrementally to /api/sow-sections via PATCH.");
  };

  // --- PRINT MODE LOGIC ---
  const handlePrint = () => {
    window.print();
  };

  if (loading) return <div className="p-8 text-white">Loading SOW Data...</div>;

  if (selectedSow) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between print:hidden">
          <div className="flex items-center gap-4">
            <button onClick={() => setSelectedSow(null)} className="px-3 py-1.5 bg-[var(--input)]/50 rounded-lg hover:bg-white/10 text-white transition text-xs font-bold">
              ← Back to Dashboard
            </button>
            <h2 className="text-xl font-black text-white">SOW Builder: {selectedSow.sow_number}</h2>
          </div>
          <div className="flex gap-2">
            <button onClick={handleSaveSections} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold text-xs text-white shadow-lg transition flex items-center gap-2">
              <Save className="w-4 h-4" /> Save Draft
            </button>
            <button onClick={handlePrint} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-xs text-white shadow-lg transition flex items-center gap-2">
              <Printer className="w-4 h-4" /> Generate PDF
            </button>
          </div>
        </div>

        {/* PRINTABLE A4 AREA */}
        <div className="bg-white text-black p-8 md:p-16 rounded-xl shadow-2xl mx-auto max-w-4xl print:p-0 print:shadow-none print:m-0 print:w-full">
          
          {/* Header */}
          <div className="flex justify-between items-start border-b-2 border-gray-800 pb-8 mb-8">
            <div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tight">STATEMENT OF WORK</h1>
              <p className="text-gray-500 font-mono mt-2 uppercase tracking-widest text-xs">Ref: {selectedSow.sow_number} • v{selectedSow.version}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-black text-blue-700">WebFarm</div>
              <p className="text-sm text-gray-500 font-medium">Enterprise Technology Solutions</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-12">
            <div className="space-y-1">
              <p className="text-[10px] uppercase font-bold text-gray-400">Prepared For</p>
              <p className="font-bold text-gray-800 text-sm">Client Company (Dynamic)</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] uppercase font-bold text-gray-400">Effective Date</p>
              <p className="font-bold text-gray-800 text-sm">{selectedSow.effective_date || 'Pending Signature'}</p>
            </div>
          </div>

          {/* Dynamic Sections */}
          <div className="space-y-8">
            {sections.map((sec, i) => (
              <div key={sec.id || i} className="space-y-3 print:break-inside-avoid">
                <h3 className="text-lg font-black text-gray-900 border-b border-gray-200 pb-2">{sec.section_title}</h3>
                <textarea 
                  className="w-full bg-transparent border border-transparent hover:border-gray-200 focus:border-blue-500 p-2 rounded-lg resize-none min-h-[100px] text-sm text-gray-700 leading-relaxed transition print:border-none print:p-0 print:resize-none"
                  value={sec.content_text}
                  onChange={(e) => {
                    const newSecs = [...sections];
                    newSecs[i].content_text = e.target.value;
                    setSections(newSecs);
                  }}
                  placeholder="Enter section content here..."
                />
              </div>
            ))}
          </div>

          {/* Milestones Area */}
          <div className="mt-12 space-y-6 print:break-inside-avoid">
             <h3 className="text-xl font-black text-gray-900 border-b-2 border-gray-800 pb-2 flex justify-between items-center">
               Project Milestones
               <button className="print:hidden text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full flex items-center gap-1 hover:bg-blue-200">
                 <Plus className="w-3 h-3" /> Add Milestone
               </button>
             </h3>
             
             {milestones.length === 0 ? (
               <p className="text-sm text-gray-400 italic">No milestones defined yet.</p>
             ) : (
               <div className="space-y-4">
                 {milestones.map((m, i) => (
                   <div key={i} className="border border-gray-200 p-4 rounded-xl">
                     <h4 className="font-bold text-gray-800">{m.phase_name}</h4>
                     <p className="text-xs text-gray-600 mt-1">{m.description}</p>
                   </div>
                 ))}
               </div>
             )}
          </div>

          {/* Signatures */}
          <div className="mt-20 pt-8 border-t-2 border-gray-800 grid grid-cols-2 gap-12 print:break-inside-avoid">
            <div>
              <p className="font-bold text-xs uppercase text-gray-400 mb-8">Accepted By Client</p>
              <div className="border-b border-gray-300 w-full mb-2"></div>
              <p className="text-sm text-gray-700 font-medium">Signature & Date</p>
            </div>
            <div>
              <p className="font-bold text-xs uppercase text-gray-400 mb-8">Accepted By WebFarm</p>
              <div className="border-b border-gray-300 w-full mb-2"></div>
              <p className="text-sm text-gray-700 font-medium">Authorized Signatory</p>
            </div>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left print:hidden">
      
      {/* Dashboard KPI */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] space-y-2">
          <div className="flex items-center gap-2 text-[var(--color-text-secondary)]"><FileText className="w-4 h-4"/> <span className="text-xs font-bold uppercase tracking-wider">Total SOWs</span></div>
          <div className="text-3xl font-black text-[var(--color-text-primary)]">{totalSow}</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] space-y-2">
          <div className="flex items-center gap-2 text-amber-500"><Clock className="w-4 h-4"/> <span className="text-xs font-bold uppercase tracking-wider">Draft / Review</span></div>
          <div className="text-3xl font-black text-amber-500">{draftSow}</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] space-y-2">
          <div className="flex items-center gap-2 text-green-500"><CheckCircle2 className="w-4 h-4"/> <span className="text-xs font-bold uppercase tracking-wider">Approved / Signed</span></div>
          <div className="text-3xl font-black text-green-500">{approvedSow}</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] space-y-2 flex flex-col justify-center items-center">
          <button onClick={handleCreateSOW} className="w-full h-full min-h-[60px] bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-black transition flex items-center justify-center gap-2 shadow-lg">
            <Plus className="w-5 h-5"/> NEW SOW
          </button>
        </div>
      </div>

      {/* SOW List */}
      <div className="glass-panel rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
        <table className="w-full text-sm text-left text-[var(--color-text-primary)]">
          <thead className="text-[10px] uppercase font-mono bg-white/5 text-[var(--color-text-secondary)]">
            <tr>
              <th className="px-6 py-4">SOW Ref</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Prepared By</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-semibold">
            {sows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500 italic">No Statements of Work generated yet.</td>
              </tr>
            ) : sows.map(sow => (
              <tr key={sow.id} className="hover:bg-white/5 transition group cursor-pointer" onClick={() => handleOpenSow(sow)}>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-purple-400" />
                    <span>{sow.sow_number}</span>
                    <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-gray-400">v{sow.version}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${sow.status === 'Draft' ? 'bg-amber-500/20 text-amber-500' : 'bg-green-500/20 text-green-500'}`}>
                    {sow.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-400">{sow.prepared_by}</td>
                <td className="px-6 py-4 text-gray-400">{sow.prepared_date}</td>
                <td className="px-6 py-4 text-right">
                  <button className="p-2 bg-white/5 hover:bg-purple-600 rounded-lg text-gray-400 hover:text-white transition">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}
