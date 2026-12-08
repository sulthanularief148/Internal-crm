"use client";

import React, { useMemo } from 'react';
import { Inbox, Flame, Trophy, Mail, ArrowRight, TrendingUp } from 'lucide-react';
import { Lead, Subscriber } from '../../types/crm';
import { LEAD_STATUSES, OPEN_STATUSES } from '@/lib/adminConfig';
import type { AdminTab } from '../layout/AdminSidebar';

interface AdminOverviewProps {
  leads: Lead[];
  subscribers: Subscriber[];
  onOpenLead: (leadId: string) => void;
  onGoTo: (tab: AdminTab, status?: string) => void;
}

const DAY = 86_400_000;

function since(dateStr: string | undefined, days: number) {
  if (!dateStr) return false;
  const t = new Date(dateStr).getTime();
  return !Number.isNaN(t) && Date.now() - t <= days * DAY;
}

function timeAgo(dateStr?: string) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  if (Number.isNaN(diff)) return '';
  const mins = Math.round(diff / 60000);
  if (mins < 60) return `${Math.max(mins, 1)}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function AdminOverview({ leads, subscribers, onOpenLead, onGoTo }: AdminOverviewProps) {
  const stats = useMemo(() => {
    const newLeads = leads.filter(l => l.status === 'New');
    const open = leads.filter(l => OPEN_STATUSES.includes(l.status));
    const won = leads.filter(l => l.status === 'Won').length;
    const closed = won + leads.filter(l => l.status === 'Lost').length;
    return {
      newCount: newLeads.length,
      thisWeek: leads.filter(l => since(l.created_at, 7)).length,
      open: open.length,
      winRate: closed ? Math.round((won / closed) * 100) : null,
      won,
      subs: subscribers.length,
      subsVerified: subscribers.filter(s => Boolean(s.double_opt_in)).length,
      subsThisMonth: subscribers.filter(s => since(s.created_at, 30)).length,
    };
  }, [leads, subscribers]);

  const byStatus = useMemo(
    () => LEAD_STATUSES.map(status => ({ status, count: leads.filter(l => l.status === status).length })),
    [leads],
  );
  const maxCount = Math.max(1, ...byStatus.map(s => s.count));

  const latest = useMemo(
    () => [...leads].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 6),
    [leads],
  );

  const cards = [
    { label: 'New leads', value: stats.newCount, hint: `${stats.thisWeek} this week`, icon: Inbox, gradient: 'from-blue-500 to-cyan-500', glow: 'shadow-blue-500/10', onClick: () => onGoTo('leads', 'New') },
    { label: 'Open pipeline', value: stats.open, hint: 'New → Negotiation', icon: Flame, gradient: 'from-orange-500 to-amber-500', glow: 'shadow-orange-500/10', onClick: () => onGoTo('leads', 'All') },
    { label: 'Won', value: stats.won, hint: stats.winRate === null ? 'No closed leads' : `${stats.winRate}% win rate`, icon: Trophy, gradient: 'from-emerald-500 to-green-500', glow: 'shadow-emerald-500/10', onClick: () => onGoTo('leads', 'Won') },
    { label: 'Subscribers', value: stats.subs, hint: `${stats.subsVerified} verified · ${stats.subsThisMonth} in 30d`, icon: Mail, gradient: 'from-violet-500 to-purple-500', glow: 'shadow-violet-500/10', onClick: () => onGoTo('subscribers') },
  ];

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map(({ label, value, hint, icon: Icon, gradient, glow, onClick }) => (
          <button
            key={label}
            onClick={onClick}
            className="card card-interactive text-left p-4 group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider">{label}</span>
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${gradient} ${glow} shadow-lg flex items-center justify-center`}>
                <Icon className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="text-[28px] font-bold text-white tabular-nums tracking-tight">{value}</div>
            <div className="mt-1.5 text-[11px] text-zinc-500 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              {hint}
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-3">
        {/* Latest Enquiries */}
        <section className="xl:col-span-3 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[14px] font-semibold text-white">Latest enquiries</h2>
            <button onClick={() => onGoTo('leads', 'All')} className="text-[11px] font-medium text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {latest.length === 0 ? (
            <p className="text-[13px] text-zinc-500 py-10 text-center">No enquiries yet.</p>
          ) : (
            <div className="space-y-1">
              {latest.map(l => (
                <button key={l.id} onClick={() => onOpenLead(l.lead_id)} className="w-full py-2.5 flex items-center gap-3 text-left hover:bg-[var(--surface-hover)] rounded-xl px-3 -mx-1 transition-all duration-150 group">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500/15 to-blue-500/15 text-violet-300 flex items-center justify-center text-xs font-semibold shrink-0 ring-1 ring-violet-500/10">
                    {(l.name || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium text-white truncate group-hover:text-violet-200 transition-colors">
                      {l.name}{l.company_name ? <span className="text-zinc-500 font-normal"> · {l.company_name}</span> : null}
                    </div>
                    <div className="text-[11px] text-zinc-600 truncate">{l.service_required || 'General enquiry'}{l.budget ? ` · ${l.budget}` : ''}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[11px] font-medium text-zinc-300">{l.status}</div>
                    <div className="text-[11px] text-zinc-600">{timeAgo(l.created_at)}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Pipeline */}
        <section className="xl:col-span-2 card p-5">
          <h2 className="text-[14px] font-semibold text-white mb-4">Pipeline</h2>
          <div className="space-y-3">
            {byStatus.map(({ status, count }) => (
              <button key={status} onClick={() => onGoTo('leads', status)} className="w-full text-left group">
                <div className="flex justify-between text-[11px] mb-1.5">
                  <span className="text-zinc-400 group-hover:text-white transition-colors font-medium">{status}</span>
                  <span className="text-zinc-500 tabular-nums font-mono">{count}</span>
                </div>
                <div className="h-[6px] rounded-full bg-white/[0.03] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${status === 'Won' ? 'bg-gradient-to-r from-emerald-500 to-green-400' : status === 'Lost' ? 'bg-gradient-to-r from-red-500/70 to-red-400/50' : 'bg-gradient-to-r from-violet-500 to-blue-500'}`}
                    style={{ width: `${(count / maxCount) * 100}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
