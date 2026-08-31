"use client";

import React, { useState } from 'react';
import { Save, Printer, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { Contract, ContractSection } from './types';
import ContractPDF from './ContractPDF';
import { apiClient } from "@/lib/apiClient";

interface BuilderProps {
  contract: Contract;
  sections: ContractSection[];
  setSections: React.Dispatch<React.SetStateAction<ContractSection[]>>;
  onBack: () => void;
  onSave: () => void;
  onPrint: () => void;
}

export default function ContractBuilder({ contract, sections, setSections, onBack, onSave, onPrint }: BuilderProps) {
  
  const [converting, setConverting] = useState(false);

  const handleSectionChange = (index: number, val: string) => {
    const updated = [...sections];
    updated[index].content_text = val;
    setSections(updated);
  };

  const handleConvertToProject = async () => {
    if (!window.confirm("Convert this Contract into a new Project? This will clone the associated SOW scope and milestones.")) return;
    
    try {
      setConverting(true);
      const res = await apiClient.fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'convert', contract_id: contract.id })
      });
      const data = await res.json();
      if (data.success) {
        alert("Project generated successfully! Navigate to the Project Engine to view it.");
      } else {
        alert("Conversion failed: " + data.message);
      }
    } catch (err) {
      alert("Error generating project.");
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar - Hidden when printing */}
      <div className="flex items-center justify-between print:hidden">
        <button 
          onClick={onBack} 
          className="px-3 py-1.5 bg-[var(--input)]/50 rounded-lg hover:bg-white/10 text-[var(--color-text-primary)] transition text-xs font-bold flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Contracts
        </button>
        <div className="flex gap-2">
          <button 
            onClick={onSave} 
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold text-xs text-white shadow-lg transition flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> Save Draft
          </button>
          <button 
            onClick={onPrint} 
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-xs text-white shadow-lg transition flex items-center gap-2"
          >
            <Printer className="w-4 h-4" /> Generate PDF
          </button>
          {contract.status === 'Signed' && (
            <button 
              onClick={handleConvertToProject} 
              disabled={converting}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold text-xs text-white shadow-lg transition flex items-center gap-2"
            >
              {converting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />} Convert to Project
            </button>
          )}
        </div>
      </div>

      {/* Editor Surface */}
      <div className="bg-[var(--card)] border border-[var(--border)] p-6 rounded-xl print:hidden">
        <div className="mb-6 flex justify-between items-start border-b border-[var(--border)] pb-4">
          <div>
            <h2 className="text-xl font-black text-[var(--color-text-primary)]">Contract Builder</h2>
            <p className="text-sm text-[var(--color-text-secondary)] font-mono">{contract.contract_number} • {contract.contract_type}</p>
          </div>
          <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold text-[var(--color-text-primary)]">
            v{contract.version} • {contract.status}
          </span>
        </div>

        <div className="space-y-6">
          {sections.map((sec, i) => (
            <div key={sec.id || i} className="space-y-2">
              <h3 className="text-sm font-bold text-[var(--color-text-primary)]">{sec.section_title}</h3>
              <textarea 
                className="w-full bg-[var(--input)] text-[var(--color-text-primary)] border border-transparent focus:border-purple-500 p-3 rounded-lg resize-y min-h-[120px] text-sm leading-relaxed transition"
                value={sec.content_text}
                onChange={(e) => handleSectionChange(i, e.target.value)}
                placeholder="Enter legal clause here..."
              />
            </div>
          ))}
        </div>
      </div>

      {/* PDF Generation Surface (Only visible when printing) */}
      <div className="hidden print:block">
        <ContractPDF contract={contract} sections={sections} />
      </div>

    </div>
  );
}
