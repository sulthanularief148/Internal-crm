"use client";

import React, { useState } from 'react';
import { ChevronRight, Search, Filter } from 'lucide-react';
import { Contract } from './types';

interface ListProps {
  contracts: Contract[];
  onSelect: (c: Contract) => void;
}

export default function ContractList({ contracts, onSelect }: ListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = contracts.filter(c => {
    const matchesSearch = c.contract_number.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.contract_type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="glass-panel rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden print:hidden">
      
      {/* Search & Filter Bar */}
      <div className="p-4 border-b border-[var(--border)] flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search contracts..." 
            className="w-full bg-[var(--input)] text-[var(--color-text-primary)] border border-transparent focus:border-[var(--primary)] rounded-lg pl-9 pr-4 py-2 text-sm transition"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
          <select 
            className="bg-[var(--input)] text-[var(--color-text-primary)] border border-transparent focus:border-[var(--primary)] rounded-lg pl-9 pr-8 py-2 text-sm transition appearance-none cursor-pointer"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Internal Review">Internal Review</option>
            <option value="Client Reviewing">Client Reviewing</option>
            <option value="Approved">Approved</option>
            <option value="Signed">Signed</option>
          </select>
        </div>
      </div>

      <table className="w-full text-sm text-left text-[var(--color-text-primary)]">
        <thead className="text-[10px] uppercase font-mono bg-white/5 text-[var(--color-text-secondary)]">
          <tr>
            <th className="px-6 py-4">Contract ID</th>
            <th className="px-6 py-4">Type</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Prepared By</th>
            <th className="px-6 py-4">Date</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5 font-semibold">
          {filtered.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-8 text-center text-gray-500 italic">No contracts found.</td>
            </tr>
          ) : filtered.map(c => (
            <tr key={c.id} className="hover:bg-white/5 transition group cursor-pointer" onClick={() => onSelect(c)}>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <span className="text-purple-400 font-mono">{c.contract_number}</span>
                  <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-gray-400">v{c.version}</span>
                </div>
              </td>
              <td className="px-6 py-4">{c.contract_type}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded text-xs font-bold 
                  ${c.status === 'Draft' ? 'bg-gray-500/20 text-gray-400' : 
                    c.status.includes('Review') ? 'bg-amber-500/20 text-amber-500' : 
                    'bg-green-500/20 text-green-500'}`}>
                  {c.status}
                </span>
              </td>
              <td className="px-6 py-4 text-gray-400">{c.prepared_by}</td>
              <td className="px-6 py-4 text-gray-400">{c.prepared_date}</td>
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
  );
}
