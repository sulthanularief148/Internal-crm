"use client";

import React, { useState } from 'react';
import { Search, Filter, ChevronRight } from 'lucide-react';
import { Project } from './types';

interface ListProps {
  projects: Project[];
  onSelect: (p: Project) => void;
}

export default function ProjectList({ projects, onSelect }: ListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const filtered = projects.filter(p => {
    const matchesSearch = p.project_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (p.manager || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const matchesPriority = priorityFilter === 'All' || p.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="glass-panel rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden print:hidden">
      
      {/* Search & Filter */}
      <div className="p-4 border-b border-[var(--border)] flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search projects by name or manager..." 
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
            <option value="Planning">Planning</option>
            <option value="Kickoff">Kickoff</option>
            <option value="Design">Design</option>
            <option value="Development">Development</option>
            <option value="Testing">Testing</option>
            <option value="Client Review">Client Review</option>
            <option value="Deployment">Deployment</option>
            <option value="Completed">Completed</option>
            <option value="On Hold">On Hold</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
        <div className="relative">
          <select 
            className="bg-[var(--input)] text-[var(--color-text-primary)] border border-transparent focus:border-[var(--primary)] rounded-lg px-4 py-2 text-sm transition appearance-none cursor-pointer"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="All">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Urgent">Urgent</option>
          </select>
        </div>
      </div>

      <table className="w-full text-sm text-left text-[var(--color-text-primary)]">
        <thead className="text-[10px] uppercase font-mono bg-white/5 text-[var(--color-text-secondary)]">
          <tr>
            <th className="px-6 py-4">Project</th>
            <th className="px-6 py-4">Manager</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Priority</th>
            <th className="px-6 py-4">Progress</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5 font-semibold">
          {filtered.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-8 text-center text-gray-500 italic">No projects found.</td>
            </tr>
          ) : filtered.map(p => (
            <tr key={p.id} className="hover:bg-white/5 transition group cursor-pointer" onClick={() => onSelect(p)}>
              <td className="px-6 py-4">
                <div className="font-bold text-blue-400">{p.project_name}</div>
                <div className="text-[10px] text-gray-500 font-mono">ID: PROJ-{p.id.toString().padStart(4, '0')}</div>
              </td>
              <td className="px-6 py-4 text-gray-400">{p.manager}</td>
              <td className="px-6 py-4">
                <span className="px-2 py-1 rounded text-xs font-bold bg-white/5 text-gray-300">
                  {p.status}
                </span>
              </td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded text-xs font-bold 
                  ${p.priority === 'Urgent' ? 'bg-red-500/20 text-red-500' : 
                    p.priority === 'High' ? 'bg-amber-500/20 text-amber-500' : 
                    'bg-gray-500/20 text-gray-400'}`}>
                  {p.priority}
                </span>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden w-24">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${p.completion_percentage}%` }}></div>
                  </div>
                  <span className="text-[10px] text-gray-400">{p.completion_percentage}%</span>
                </div>
              </td>
              <td className="px-6 py-4 text-right">
                <button className="p-2 bg-white/5 hover:bg-blue-600 rounded-lg text-gray-400 hover:text-white transition">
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
