"use client";

import React, { useState } from 'react';
import { ChevronDown, ChevronRight, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { ProjectMilestone, ProjectTask } from './types';

interface TasksProps {
  milestones: ProjectMilestone[];
  tasks: ProjectTask[];
  onUpdateTaskStatus: (taskId: number, newStatus: string) => void;
}

export default function ProjectTasks({ milestones, tasks, onUpdateTaskStatus }: TasksProps) {
  const [expandedMilestones, setExpandedMilestones] = useState<Record<number, boolean>>({});

  const toggleMilestone = (mId: number) => {
    setExpandedMilestones(prev => ({ ...prev, [mId]: !prev[mId] }));
  };

  return (
    <div className="space-y-4">
      {milestones.length === 0 ? (
        <div className="p-8 text-center text-gray-500 italic bg-[var(--card)] rounded-xl border border-[var(--border)]">
          No milestones defined. Convert from SOW or add manually.
        </div>
      ) : milestones.map(m => {
        const mTasks = tasks.filter(t => t.milestone_id === m.id);
        const isExpanded = expandedMilestones[m.id] !== false; // Default true
        
        return (
          <div key={m.id} className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
            
            {/* Milestone Header */}
            <div 
              className="p-4 flex items-center justify-between cursor-pointer hover:bg-white/5 transition"
              onClick={() => toggleMilestone(m.id)}
            >
              <div className="flex items-center gap-3">
                {isExpanded ? <ChevronDown className="w-5 h-5 text-gray-400" /> : <ChevronRight className="w-5 h-5 text-gray-400" />}
                <div>
                  <h3 className="font-bold text-[var(--color-text-primary)]">{m.phase_name}</h3>
                  <p className="text-xs text-[var(--color-text-secondary)]">{mTasks.length} tasks</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold text-gray-400 bg-white/5 px-2 py-1 rounded">{m.status}</span>
                <div className="w-32 flex items-center gap-2">
                  <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${m.progress}%` }}></div>
                  </div>
                  <span className="text-[10px] text-gray-400 w-8">{m.progress}%</span>
                </div>
              </div>
            </div>

            {/* Tasks List */}
            {isExpanded && mTasks.length > 0 && (
              <div className="border-t border-[var(--border)] bg-[#05070a]/50 p-2 space-y-2">
                {mTasks.map(t => (
                  <div key={t.id} className="flex items-center justify-between p-3 bg-[var(--input)] rounded-lg hover:border-blue-500/50 border border-transparent transition group">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => onUpdateTaskStatus(t.id, t.status === 'Done' ? 'To Do' : 'Done')}
                        className={`transition ${t.status === 'Done' ? 'text-green-500' : 'text-gray-500 hover:text-blue-400'}`}
                      >
                        <CheckCircle2 className="w-5 h-5" />
                      </button>
                      <div>
                        <div className={`font-semibold text-sm ${t.status === 'Done' ? 'text-gray-500 line-through' : 'text-[var(--color-text-primary)]'}`}>
                          {t.task_title}
                        </div>
                        <div className="text-[10px] text-gray-500 font-mono mt-0.5">Assigned: {t.assignee || 'Unassigned'} • Est: {t.estimated_hours}h</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase
                        ${t.priority === 'Urgent' ? 'bg-red-500/20 text-red-400' : 
                          t.priority === 'High' ? 'bg-amber-500/20 text-amber-400' : 
                          'bg-gray-500/20 text-gray-400'}`}>
                        {t.priority}
                      </span>
                      <select 
                        className="bg-transparent text-xs text-gray-400 font-bold outline-none border-none cursor-pointer appearance-none"
                        value={t.status}
                        onChange={(e) => onUpdateTaskStatus(t.id, e.target.value)}
                      >
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Review">Review</option>
                        <option value="Done">Done</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
          </div>
        );
      })}
    </div>
  );
}
