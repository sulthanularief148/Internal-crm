"use client";

import React from 'react';
import { 
  UserCheck, Send, TrendingUp, BarChart3, 
  Layers, BookOpen, Globe, DollarSign 
} from 'lucide-react';

import { Lead, Subscriber } from '../../types/crm';

interface CrmKpiCardsProps {
  leads: Lead[];
  subscribers: Subscriber[];
}

export default function CrmKpiCards({ leads, subscribers }: CrmKpiCardsProps) {
  // 1. Total Leads
  const totalLeads = leads.length;

  // 2. New Leads Today
  const newLeadsToday = leads.filter(l => {
    try {
      const today = new Date().toDateString();
      const leadDate = new Date(l.created_at).toDateString();
      return today === leadDate;
    } catch {
      return false;
    }
  }).length;

  // 3. Quotes Sent (Status is 'Proposal Sent' or has document/wireframe attachments)
  const quotesSent = leads.filter(l => 
    l.status === 'Proposal Sent' || l.document_url || l.wireframes_url
  ).length;

  // 4. Conversion Rate (Won Leads / Total Leads)
  const wonCount = leads.filter(l => l.status === 'Won').length;
  const conversionRate = totalLeads > 0 
    ? ((wonCount / totalLeads) * 100).toFixed(1) 
    : '0';

  // Helper to extract numbers from budget string
  const parseBudgetValue = (bStr: string): number => {
    if (!bStr) return 0;
    // Map standard budget options to average numeric values
    if (bStr.includes('4,99,999') || bStr.includes('500,000')) return 500000;
    if (bStr.includes('1,49,999') || bStr.includes('150,000')) return 150000;
    if (bStr.includes('49,999') || bStr.includes('50,000')) return 50000;
    if (bStr.includes('25,000')) return 25000;
    if (bStr.includes('10,000')) return 10000;
    if (bStr.includes('5,000')) return 5000;
    // Extract digits fallback
    const digits = bStr.replace(/[^0-9]/g, '');
    return digits ? parseInt(digits) : 0;
  };

  // 5. Monthly Revenue (Sum of Won projects' budgets converted to monthly MRR, or overall book value)
  const totalRevenue = leads
    .filter(l => l.status === 'Won')
    .reduce((sum, l) => sum + parseBudgetValue(l.budget), 0);

  // 6. Active Projects (Status Negotiation or Won or Qualified)
  const activeProjects = leads.filter(l => 
    ['Qualified', 'Proposal Sent', 'Negotiation', 'Won'].includes(l.status)
  ).length;

  // 7. Verified Newsletter Subscribers
  const verifiedSubscribers = subscribers.filter(s => s.double_opt_in === 1).length;

  // 8. Website Visitors (Simulated telemetry traffic check)
  const websiteVisitors = totalLeads * 14 + 1420;

  const kpis = [
    {
      title: 'Total Leads',
      value: totalLeads,
      description: 'Total logged scoping requests',
      icon: UserCheck,
      color: 'text-[#2563eb]',
      bg: 'bg-[#2563eb]/5'
    },
    {
      title: 'New Leads Today',
      value: newLeadsToday,
      description: 'Incoming queries today',
      icon: Layers,
      color: 'text-amber-500',
      bg: 'bg-amber-500/5'
    },
    {
      title: 'Quotes Sent',
      value: quotesSent,
      description: 'Milestone costings shared',
      icon: Send,
      color: 'text-cyan-500',
      bg: 'bg-cyan-500/5'
    },
    {
      title: 'Conversion Rate',
      value: `${conversionRate}%`,
      description: 'Leads converted to Won status',
      icon: TrendingUp,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/5'
    },
    {
      title: 'Monthly Revenue',
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      description: 'Total pipeline value of Won leads',
      icon: DollarSign,
      color: 'text-emerald-600',
      bg: 'bg-emerald-600/5'
    },
    {
      title: 'Active Projects',
      value: activeProjects,
      description: 'Engagements currently scoping',
      icon: BarChart3,
      color: 'text-[#8b5cf6]',
      bg: 'bg-[#8b5cf6]/5'
    },
    {
      title: 'Subscribers',
      value: verifiedSubscribers,
      description: 'Double opt-in verified readers',
      icon: BookOpen,
      color: 'text-[#8b5cf6]',
      bg: 'bg-[#8b5cf6]/5'
    },
    {
      title: 'Website Visitors',
      value: websiteVisitors.toLocaleString(),
      description: 'Simulated unique visitors count',
      icon: Globe,
      color: 'text-[#06b6d4]',
      bg: 'bg-[#06b6d4]/5'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <div key={idx} className="glass-panel p-5 rounded-2xl bg-[var(--card)]/90 border border-[var(--border)] text-left flex flex-col justify-between hover:shadow-md transition">
            <div className="flex justify-between items-start">
              <span className="text-[9px] font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider block">{kpi.title}</span>
              <div className={`w-7 h-7 rounded-lg ${kpi.bg} flex items-center justify-center ${kpi.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-xl sm:text-2xl font-black text-[var(--color-text-primary)] block truncate">{kpi.value}</span>
              <span className="text-[8px] font-medium text-[var(--color-text-secondary)] block mt-0.5">{kpi.description}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
