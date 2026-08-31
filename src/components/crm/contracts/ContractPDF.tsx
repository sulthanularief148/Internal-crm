"use client";

import React from 'react';
import { Contract, ContractSection } from './types';

interface PDFProps {
  contract: Contract;
  sections: ContractSection[];
}

export default function ContractPDF({ contract, sections }: PDFProps) {
  return (
    <div className="bg-white text-black p-0 m-0 w-full min-h-screen font-sans">
      
      {/* Cover Page Header */}
      <div className="flex justify-between items-start border-b-2 border-gray-800 pb-8 mb-12">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight uppercase">
            {contract.contract_type}
          </h1>
          <p className="text-gray-500 font-mono mt-2 uppercase tracking-widest text-xs">
            Ref: {contract.contract_number} • v{contract.version}
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black text-blue-700">WebFarm</div>
          <p className="text-sm text-gray-500 font-medium">Enterprise Technology Solutions</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-16">
        <div className="space-y-1">
          <p className="text-[10px] uppercase font-bold text-gray-400">Prepared For</p>
          <p className="font-bold text-gray-800 text-sm">Client Company (Dynamic)</p>
        </div>
        <div className="space-y-1">
          <p className="text-[10px] uppercase font-bold text-gray-400">Effective Date</p>
          <p className="font-bold text-gray-800 text-sm">{contract.effective_date || 'Pending Signature'}</p>
        </div>
      </div>

      {/* Contract Sections */}
      <div className="space-y-8">
        {sections.map((sec, i) => (
          <div key={sec.id || i} className="space-y-3 print:break-inside-avoid">
            <h3 className="text-lg font-black text-gray-900 border-b border-gray-200 pb-2">
              {sec.section_title}
            </h3>
            <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {sec.content_text || ' '}
            </div>
          </div>
        ))}
      </div>

      {/* Signatures */}
      <div className="mt-24 pt-8 border-t-2 border-gray-800 grid grid-cols-2 gap-12 print:break-inside-avoid">
        <div>
          <p className="font-bold text-xs uppercase text-gray-400 mb-12">Accepted By Client</p>
          <div className="border-b border-gray-400 w-full mb-2"></div>
          <p className="text-sm text-gray-700 font-medium">Signature & Date</p>
          <p className="text-xs text-gray-500 mt-1">Authorized Representative</p>
        </div>
        <div>
          <p className="font-bold text-xs uppercase text-gray-400 mb-12">Accepted By WebFarm</p>
          <div className="border-b border-gray-400 w-full mb-2"></div>
          <p className="text-sm text-gray-700 font-medium">Signature & Date</p>
          <p className="text-xs text-gray-500 mt-1">WebFarm Technology</p>
        </div>
      </div>

    </div>
  );
}
