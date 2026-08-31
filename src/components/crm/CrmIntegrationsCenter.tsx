"use client";

import React, { useState } from 'react';
import { 
  Mail, MessageSquare, Calendar, CheckSquare, 
  DollarSign, FileText, GitBranch, ChevronRight 
} from 'lucide-react';

export default function CrmIntegrationsCenter() {
  const [integrations, setIntegrations] = useState([
    {
      id: 'email',
      title: 'Email Sync & Intake',
      description: 'Automatically map incoming support@ and sales@ threads directly to customer profiles.',
      icon: Mail,
      status: 'Active (SMTP/Gmail)',
      color: 'text-blue-500',
      bg: 'bg-blue-500/5',
      roadmap: 'Phase 1: Completed. Phase 2: Full IMAP sync for bidirectional conversations planned Q3 2026.'
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp Business API',
      description: 'Trigger instant notifications, scoping briefs, and updates directly to client mobile phones.',
      icon: MessageSquare,
      status: 'Planned',
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/5',
      roadmap: 'Provides WhatsApp message logs in client workspaces. Slated for deployment in Q4 2026.'
    },
    {
      id: 'calendar',
      title: 'Google Calendar Scheduling',
      description: 'Allow clients to reserve tech scoping sessions that auto-assign to engineering team members.',
      icon: Calendar,
      status: 'Planned',
      color: 'text-amber-500',
      bg: 'bg-amber-500/5',
      roadmap: 'Synchronizes meeting alerts with lead timeline history log. Slated for Q4 2026.'
    },
    {
      id: 'tasks',
      title: 'Task & Milestone boards',
      description: 'Collaborate with clients using shared boards inside the dashboard to track project phases.',
      icon: CheckSquare,
      status: 'Planned',
      color: 'text-purple-500',
      bg: 'bg-purple-500/5',
      roadmap: 'Agile milestone cards integrated with client overview sheet. Slated for Q1 2027.'
    },
    {
      id: 'invoices',
      title: 'Stripe & Razorpay Invoicing',
      description: 'Generate milestone invoices and process multi-currency payments with automated tax reporting.',
      icon: DollarSign,
      status: 'Planned',
      color: 'text-emerald-600',
      bg: 'bg-emerald-600/5',
      roadmap: 'Generates deposit links directly inside lead panels. Slated for Q1 2027.'
    },
    {
      id: 'proposals',
      title: 'Dynamic Proposals & Contracts',
      description: 'Draft tech requirements, collect e-signatures, and store legally-binding contracts.',
      icon: FileText,
      status: 'Planned',
      color: 'text-cyan-500',
      bg: 'bg-cyan-500/5',
      roadmap: 'Interactive scope generator with PDF exports. Slated for Q2 2027.'
    },
    {
      id: 'projects',
      title: 'Jira & GitHub Integration',
      description: 'Map won leads to GitHub repositories or Jira project boards to automate build updates.',
      icon: GitBranch,
      status: 'Planned',
      color: 'text-slate-500',
      bg: 'bg-slate-500/5',
      roadmap: 'Auto-deploys staging environments on won leads. Slated for Q2 2027.'
    }
  ]);

  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="lg:col-span-12 space-y-6 animate-fade-in text-left">
      <div className="bg-[var(--card)]/90 p-5 border border-[var(--border)] rounded-3xl">
        <h3 className="font-display font-black text-lg text-[var(--color-text-primary)]">Future-Proof Integrations Center</h3>
        <p className="text-xs text-[var(--color-text-secondary)] font-medium mt-1 leading-relaxed">
          WF CRM Enterprise is built on a scalable decoupled architecture. Toggle planned integrations below to view engineering scopes and roadmaps.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((item) => {
          const Icon = item.icon;
          const isExpanded = expandedId === item.id;
          const isActive = item.status.includes('Active');

          return (
            <div 
              key={item.id}
              className="glass-panel p-5 rounded-3xl border border-[var(--border)] bg-[var(--card)]/90 flex flex-col justify-between hover:shadow-md transition duration-200"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl ${item.bg} flex items-center justify-center ${item.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[var(--color-text-primary)]">{item.title}</h4>
                      <span className={`text-[8px] font-mono font-black uppercase px-2 py-0.5 rounded border mt-0.5 inline-block ${
                        isActive ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-[var(--input)] border-[var(--border)] text-[var(--color-text-secondary)]'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Simulated Toggle Switch */}
                    <div 
                      onClick={() => alert(`${item.title} integration module is scheduled for implementation in our upcoming release cycle.`)}
                      className={`w-9 h-5 rounded-full p-0.5 cursor-pointer transition-colors duration-200 ${
                        isActive ? 'bg-emerald-500' : 'bg-[var(--border)]'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform duration-200 ${
                        isActive ? 'translate-x-4' : 'translate-x-0'
                      }`} />
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-[var(--color-text-secondary)] font-semibold leading-relaxed">
                  {item.description}
                </p>

                {isExpanded && (
                  <div className="p-3.5 bg-[var(--input)]/60 rounded-2xl border border-[var(--border)] animate-fade-in text-[10px] font-semibold text-[var(--color-text-primary)] space-y-1">
                    <span className="text-[9px] font-mono text-[var(--color-text-secondary)] uppercase block">// Integration roadmap scope</span>
                    <p className="leading-relaxed">{item.roadmap}</p>
                  </div>
                )}
              </div>

              <button
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
                className="mt-4 flex items-center gap-1.5 text-[9px] font-mono font-black uppercase text-[#2563eb] hover:underline cursor-pointer pt-2 border-t border-[var(--border)]/40 w-fit"
              >
                <span>{isExpanded ? 'Hide roadmap' : 'Inspect roadmap scope'}</span>
                <ChevronRight className={`w-3.5 h-3.5 transform transition ${isExpanded ? 'rotate-90' : 'rotate-0'}`} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
