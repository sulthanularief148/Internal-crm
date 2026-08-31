"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, CheckCircle2, Clock, Play, ListTodo } from 'lucide-react';
import { DeveloperTask, Lead } from '../../types/crm';

interface CrmTasksBoardProps {
  currentUser: { username: string; role: string; name: string } | null;
  leads: Lead[];
}

export default function CrmTasksBoard({ currentUser, leads }: CrmTasksBoardProps) {
  const [tasks, setTasks] = useState<DeveloperTask[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newLeadId, setNewLeadId] = useState('');
  const [newDev, setNewDev] = useState('');

  // Load and bootstrap tasks
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('crm_developer_tasks');
      if (stored) {
        setTasks(JSON.parse(stored));
      } else {
        // Bootstrap default tasks
        const bootstrap: DeveloperTask[] = [
          {
            id: 'task_1',
            leadId: 'lead_1',
            leadName: 'FusionERP System Architecture',
            title: 'Configure reverse proxy on Cloudflare VPS',
            description: 'Setup routing rules for the Spring Boot API behind a secure SSL reverse proxy gateway.',
            status: 'Pending',
            developerUsername: 'developer',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            id: 'task_2',
            leadId: 'lead_2',
            leadName: 'DropTaxi Dispatch',
            title: 'Normalise MySQL schema for payroll records',
            description: 'Refactor executive database columns to use foreign keys and proper index logs.',
            status: 'WIP',
            developerUsername: 'developer',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            id: 'task_3',
            leadId: 'lead_3',
            leadName: 'WebFarm AI Assistant',
            title: 'Build React Native companionship maps',
            description: 'Implement driver coordinate sync via low-latency WebSockets connections.',
            status: 'Completed',
            developerUsername: 'developer',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ];
        setTasks(bootstrap);
        localStorage.setItem('crm_developer_tasks', JSON.stringify(bootstrap));
      }
    }
  }, []);

  const saveTasks = (updated: DeveloperTask[]) => {
    setTasks(updated);
    localStorage.setItem('crm_developer_tasks', JSON.stringify(updated));
  };

  // Filter tasks based on role (Developer sees only their tasks)
  const filteredTasks = currentUser?.role === 'Developer'
    ? tasks.filter(t => t.developerUsername === currentUser.username)
    : tasks;

  // Handles adding new tasks
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const assignedLead = leads.find(l => l.lead_id === newLeadId);
    const leadName = assignedLead ? assignedLead.name : 'General Task';

    const targetDev = currentUser?.role === 'Developer'
      ? currentUser.username
      : (newDev.trim() || 'developer');

    const newTask: DeveloperTask = {
      id: 'task_' + Date.now(),
      leadId: newLeadId || 'general',
      leadName,
      title: newTitle.trim(),
      description: newDesc.trim(),
      status: 'Pending',
      developerUsername: targetDev.toLowerCase(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updated = [newTask, ...tasks];
    saveTasks(updated);

    setNewTitle('');
    setNewDesc('');
    setNewLeadId('');
    setNewDev('');
  };

  // Handles moving task status
  const handleUpdateStatus = (id: string, newStatus: 'Pending' | 'WIP' | 'Completed') => {
    const updated = tasks.map(t => {
      if (t.id === id) {
        return {
          ...t,
          status: newStatus,
          updatedAt: new Date().toISOString()
        };
      }
      return t;
    });
    saveTasks(updated);
  };

  // Handles deleting tasks
  const handleDeleteTask = (id: string) => {
    if (!window.confirm('Delete this task permanently?')) return;
    const updated = tasks.filter(t => t.id !== id);
    saveTasks(updated);
  };

  // Column Render Helpers
  const renderColumn = (colStatus: 'Pending' | 'WIP' | 'Completed', titleColor: string, borderColor: string) => {
    const colTasks = filteredTasks.filter(t => t.status === colStatus);

    return (
      <div className={`bg-white/5 backdrop-blur-3xl p-6 rounded-[30px] border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.2)] flex-1 flex flex-col gap-6 min-h-[550px] border-t-4 ${borderColor}`}>
        {/* Column Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <span className={`w-3 h-3 rounded-full ${titleColor} shadow-[0_0_10px_rgba(255,255,255,0.2)]`} />
            <h4 className="font-black text-sm uppercase tracking-widest text-white">
              {colStatus} <span className="text-gray-400 bg-white/5 px-2 py-0.5 rounded-md ml-2">{colTasks.length}</span>
            </h4>
          </div>
          <ListTodo className="w-5 h-5 text-gray-500" />
        </div>

        {/* Task Cards */}
        <div className="flex flex-col gap-4 overflow-y-auto max-h-[600px] hide-scrollbar pr-2 pb-8">
          <AnimatePresence>
            {colTasks.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16 text-gray-500 text-xs font-mono uppercase tracking-widest border border-dashed border-white/20 rounded-2xl bg-white/5"
              >
                No tasks in queue
              </motion.div>
            ) : (
              colTasks.map(t => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  key={t.id}
                  className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 transition-all space-y-4 group text-left relative shadow-inner"
                >
                  <div>
                    <span className="text-[9px] font-mono font-black uppercase text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-1 rounded">
                      {t.leadName}
                    </span>
                    <h5 className="font-black text-sm text-white mt-3 leading-tight pr-4">
                      {t.title}
                    </h5>
                    {t.description && (
                      <p className="text-[11px] text-gray-400 mt-2 leading-relaxed font-medium">
                        {t.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[10px] font-mono text-gray-500">
                    <span className="bg-white/5 px-2 py-1 rounded uppercase tracking-widest">Dev: <strong className="text-gray-300">@{t.developerUsername}</strong></span>
                    
                    {/* Status controls */}
                    <div className="flex gap-2">
                      {colStatus !== 'Pending' && (
                        <button
                          onClick={() => handleUpdateStatus(t.id, 'Pending')}
                          title="Move to Pending"
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/20 text-gray-400 transition cursor-pointer"
                        >
                          <Clock className="w-4 h-4" />
                        </button>
                      )}
                      {colStatus !== 'WIP' && (
                        <button
                          onClick={() => handleUpdateStatus(t.id, 'WIP')}
                          title="Move to WIP"
                          className="p-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 transition cursor-pointer shadow-inner"
                        >
                          <Play className="w-4 h-4" />
                        </button>
                      )}
                      {colStatus !== 'Completed' && (
                        <button
                          onClick={() => handleUpdateStatus(t.id, 'Completed')}
                          title="Mark Completed"
                          className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition cursor-pointer shadow-inner"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      )}
                      {(currentUser?.role === 'Admin' || currentUser?.role === 'Manager') && (
                        <button
                          onClick={() => handleDeleteTask(t.id)}
                          title="Delete Task"
                          className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition cursor-pointer ml-2"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      
      {/* Task Creation Panel */}
      <div className="bg-white/5 backdrop-blur-3xl p-8 rounded-[40px] border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.2)] text-left">
        <h3 className="font-black text-xl text-white mb-6 tracking-tight">
          {currentUser?.role === 'Developer' ? 'Create Self Task' : 'Assign System Development Task'}
        </h3>
        
        <form onSubmit={handleAddTask} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
          <div className="space-y-2">
            <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-400 pl-1">Task Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Optimize Redis Caching"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-blue-500/50 transition placeholder-gray-500"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-400 pl-1">Description</label>
            <input
              type="text"
              placeholder="e.g. Set TTL to 3600 seconds"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-blue-500/50 transition placeholder-gray-500"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-400 pl-1">Associated Lead</label>
            <select
              value={newLeadId}
              onChange={(e) => setNewLeadId(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-blue-500/50 transition appearance-none cursor-pointer"
            >
              <option value="" className="text-black">General Development</option>
              {leads.map(l => (
                <option key={l.id} value={l.lead_id} className="text-black">{l.name} ({l.service_required})</option>
              ))}
            </select>
          </div>
          
          <div className="flex gap-3">
            {currentUser?.role !== 'Developer' && (
              <div className="space-y-2 flex-1">
                <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-400 pl-1">Assign To</label>
                <input
                  type="text"
                  placeholder="e.g. developer"
                  value={newDev}
                  onChange={(e) => setNewDev(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:border-blue-500/50 transition placeholder-gray-500"
                />
              </div>
            )}
            <button
              type="submit"
              className="px-8 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs uppercase tracking-widest hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] transition cursor-pointer self-stretch flex items-center justify-center h-[46px]"
            >
              Assign
            </button>
          </div>
        </form>
      </div>

      {/* Kanban Board columns */}
      <div className="flex flex-col xl:flex-row gap-8">
        {renderColumn('Pending', 'bg-gray-400', 'border-t-gray-500')}
        {renderColumn('WIP', 'bg-blue-400', 'border-t-blue-500')}
        {renderColumn('Completed', 'bg-emerald-400', 'border-t-emerald-500')}
      </div>

    </motion.div>
  );
}
