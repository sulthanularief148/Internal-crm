"use client";

import React, { useMemo } from 'react';
import { Inbox, Flame, Trophy, Mail, ArrowRight } from 'lucide-react';
import { Lead, Subscriber } from '../../types/crm';
import { LEAD_STATUSES, OPEN_STATUSES } from '@/lib/adminConfig';
import type { AdminTab } from '../layout/AdminSidebar';

interface AdminOverviewProps {
  leads: Lead[];
  subscribers: Subscriber[];
  onOpenLead: (leadId: string) => void;
  onGoTo: (tab: AdminTab, status?: string) => void;
}

const DAY = 24 * 60 * 60 * 1000;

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
    { label: 'New leads to answer', value: stats.newCount, hint: `${stats.thisWeek} came in this week`, icon: Inbox, onClick: () => onGoTo('leads', 'New') },
    { label: 'Open in pipeline', value: stats.open, hint: 'New to Negotiation', icon: Flame, onClick: () => onGoTo('leads', 'All') },
    { label: 'Won', value: stats.won, hint: stats.winRate === null ? 'No closed leads yet' : `${stats.winRate}% win rate`, icon: Trophy, onClick: () => onGoTo('leads', 'Won') },
    { label: 'Subscribers', value: stats.subs, hint: `${stats.subsVerified} verified · ${stats.subsThisMonth} in 30 days`, icon: Mail, onClick: () => onGoTo('subscribers') },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map(({ label, value, hint, icon: Icon, onClick }) => (
          <button
            key={label}
            onClick={onClick}
            className="text-left bg-white/5 hover:bg-white/[0.08] border border-white/10 rounded-2xl p-5 transition group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-400">{label}</span>
              <Icon className="w-4 h-4 text-purple-300" />
            </div>
            <div className="mt-3 text-3xl font-black text-white tabular-nums">{value}</div>
            <div className="mt-1 text-xs text-gray-400">{hint}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        <section className="xl:col-span-3 bg-white/5 border border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white">Latest enquiries</h2>
            <button onClick={() => onGoTo('leads', 'All')} className="text-xs font-semibold text-purple-300 hover:text-white flex items-center gap-1">
              All leads <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {latest.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">No enquiries yet. They appear here when someone submits the form on webfarmtech.com.</p>
          ) : (
            <ul className="divide-y divide-white/5">
              {latest.map(l => (
                <li key={l.id}>
                  <button onClick={() => onOpenLead(l.lead_id)} className="w-full py-3 flex items-center gap-3 text-left hover:bg-white/5 rounded-lg px-2 -mx-2 transition">
                    <div className="w-9 h-9 rounded-full bg-purple-600/30 text-purple-200 flex items-center justify-center text-sm font-bold shrink-0">
                      {(l.name || '?').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-white truncate">
                        {l.name}{l.company_name ? <span className="text-gray-400 font-normal"> · {l.company_name}</span> : null}
                      </div>
                      <div className="text-xs text-gray-400 truncate">{l.service_required || 'General enquiry'}{l.budget ? ` · ${l.budget}` : ''}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[11px] font-semibold text-gray-300">{l.status}</div>
                      <div className="text-[11px] text-gray-500">{timeAgo(l.created_at)}</div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="xl:col-span-2 bg-white/5 border border-white/10 rounded-2xl p-5">
          <h2 className="text-sm font-bold text-white mb-4">Pipeline by status</h2>
          <ul className="space-y-3">
            {byStatus.map(({ status, count }) => (
              <li key={status}>
                <button onClick={() => onGoTo('leads', status)} className="w-full text-left group">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-300 group-hover:text-white">{status}</span>
                    <span className="text-gray-400 tabular-nums">{count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${status === 'Won' ? 'bg-emerald-400' : status === 'Lost' ? 'bg-red-400/70' : 'bg-purple-400'}`}
                      style={{ width: `${(count / maxCount) * 100}%` }}
                    />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
