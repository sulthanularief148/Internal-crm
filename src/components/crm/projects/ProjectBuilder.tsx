"use client";

import React, { useState } from 'react';
import { ArrowLeft, Edit, Save, Activity, Target, MessageSquare, Folder, CheckCircle } from 'lucide-react';
import { Project, ProjectMilestone, ProjectTask, ProjectNote } from './types';
import ProjectTasks from './ProjectTasks';

interface BuilderProps {
  project: Project;
  milestones: ProjectMilestone[];
  tasks: ProjectTask[];
  notes: ProjectNote[];
  onBack: () => void;
  onUpdateTaskStatus: (taskId: number, newStatus: string) => void;
}

export default function ProjectBuilder({ project, milestones, tasks, notes, onBack, onUpdateTaskStatus }: BuilderProps) {
  const [activeTab, setActiveTab] = useState('delivery'); // 'overview', 'delivery', 'notes', 'docs'

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Top Toolbar */}
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack} 
          className="px-3 py-1.5 bg-[var(--input)]/50 rounded-lg hover:bg-white/10 text-[var(--color-text-primary)] transition text-xs font-bold flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Projects
        </button>
        <div className="flex gap-2">
          <span className="px-3 py-1.5 bg-blue-600/20 text-blue-400 rounded-lg font-bold text-xs uppercase shadow-inner flex items-center gap-2">
            <Activity className="w-4 h-4" /> {project.status}
          </span>
        </div>
      </div>

      {/* Project Header */}
      <div className="bg-[var(--card)] border border-[var(--border)] p-6 rounded-xl">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-black text-[var(--color-text-primary)]">{project.project_name}</h2>
            <div className="flex items-center gap-4 mt-2">
              <span className="text-sm font-mono text-blue-400">ID: PROJ-{project.id.toString().padStart(4, '0')}</span>
              <span className="text-sm text-gray-500 font-bold">Manager: {project.manager}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-gray-400 mb-1">Overall Progress</div>
            <div className="flex items-center gap-3">
              <div className="w-32 h-3 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${project.completion_percentage}%` }}></div>
              </div>
              <span className="text-lg font-black text-blue-400">{project.completion_percentage}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto border-b border-[var(--border)] pb-2 hide-scrollbar">
        <button onClick={() => setActiveTab('overview')} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${activeTab === 'overview' ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}><Target className="w-4 h-4"/> Overview</button>
        <button onClick={() => setActiveTab('delivery')} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${activeTab === 'delivery' ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}><CheckCircle className="w-4 h-4"/> Delivery & Tasks</button>
        <button onClick={() => setActiveTab('notes')} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${activeTab === 'notes' ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}><MessageSquare className="w-4 h-4"/> Team Notes</button>
        <button onClick={() => setActiveTab('docs')} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition ${activeTab === 'docs' ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}><Folder className="w-4 h-4"/> Document Center</button>
      </div>

      {/* Content Areas */}
      <div className="min-h-[400px]">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-[var(--card)] border border-[var(--border)] p-6 rounded-xl space-y-4">
              <h3 className="font-bold text-gray-300">Project Details</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between border-b border-white/5 pb-2"><span className="text-gray-500">Priority</span><span className="font-bold text-white">{project.priority}</span></div>
                <div className="flex justify-between border-b border-white/5 pb-2"><span className="text-gray-500">Health</span><span className="font-bold text-white">{project.health}</span></div>
                <div className="flex justify-between border-b border-white/5 pb-2"><span className="text-gray-500">Start Date</span><span className="font-bold text-white">{project.start_date || 'Pending'}</span></div>
                <div className="flex justify-between border-b border-white/5 pb-2"><span className="text-gray-500">Target End</span><span className="font-bold text-white">{project.target_end_date || 'Pending'}</span></div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'delivery' && (
          <ProjectTasks 
            milestones={milestones} 
            tasks={tasks} 
            onUpdateTaskStatus={onUpdateTaskStatus} 
          />
        )}

        {activeTab === 'notes' && (
          <div className="space-y-4">
            {notes.map(n => (
              <div key={n.id} className="bg-[var(--card)] border border-[var(--border)] p-4 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold bg-white/10 px-2 py-1 rounded text-gray-300">{n.note_type}</span>
                  <span className="text-xs text-gray-500">{new Date(n.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-gray-300 leading-relaxed">{n.content_text}</p>
                <div className="text-xs font-mono text-gray-500 text-right">— {n.created_by}</div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'docs' && (
          <div className="bg-[var(--card)] border border-[var(--border)] p-8 rounded-xl text-center">
            <Folder className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-400">Document Center</h3>
            <p className="text-sm text-gray-500 mt-2">No external documents linked yet.</p>
          </div>
        )}
      </div>

    </div>
  );
}
