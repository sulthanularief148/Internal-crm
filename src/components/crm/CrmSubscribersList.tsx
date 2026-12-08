"use client";

import React from 'react';
import { Download, Trash2, BookOpen, Mail, ShieldCheck } from 'lucide-react';
import { Subscriber } from '../../types/crm';

interface CrmSubscribersListProps {
  subscribers: Subscriber[];
  handleExportSubs: () => void;
  handleDeleteSub: (id: number) => Promise<void>;
  deletingSubId?: number | null;
}

export default function CrmSubscribersList({
  subscribers, handleExportSubs, handleDeleteSub, deletingSubId,
}: CrmSubscribersListProps) {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 card p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/15">
            <Mail className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-[14px] font-semibold text-white">Newsletter Directory</h3>
            <p className="text-[11px] text-zinc-500 mt-0.5">Verify double opt-in signups or export for campaigns.</p>
          </div>
        </div>
        <button
          onClick={handleExportSubs}
          className="px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-zinc-300 hover:bg-[var(--surface-hover)] hover:border-[var(--border-hover)] text-xs font-medium flex items-center gap-1.5 transition-all"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      {/* Table */}
      {subscribers.length > 0 ? (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-[var(--border)] text-zinc-500">
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest">ID</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest">Name</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest">Email</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest">Date</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-center">Status</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-center w-16"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {subscribers.map((sub) => (
                  <tr key={sub.id} className="hover:bg-[var(--surface-hover)] transition-all group">
                    <td className="px-4 py-3.5 font-mono text-xs text-violet-400">{sub.subscriber_id}</td>
                    <td className="px-4 py-3.5 text-[13px] font-medium text-white">{sub.name}</td>
                    <td className="px-4 py-3.5 text-[13px] text-zinc-400 font-mono">{sub.email}</td>
                    <td className="px-4 py-3.5 text-[13px] text-zinc-500">{new Date(sub.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3.5 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ring-1 ${
                        sub.double_opt_in === 1
                          ? 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 ring-amber-500/20'
                      }`}>
                        {sub.double_opt_in === 1 && <ShieldCheck className="w-3 h-3" />}
                        {sub.double_opt_in === 1 ? 'Verified' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <button
                        onClick={() => handleDeleteSub(sub.id)}
                        disabled={deletingSubId === sub.id}
                        className="p-1.5 text-zinc-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 disabled:opacity-50"
                        title="Delete subscriber"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 card space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 flex items-center justify-center mx-auto ring-1 ring-blue-500/10">
            <BookOpen className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h4 className="text-[14px] font-medium text-white">No subscribers yet</h4>
            <p className="text-[13px] text-zinc-500 mt-1.5 max-w-xs mx-auto">Updates automatically on frontend registrations and double opt-in confirmations.</p>
          </div>
        </div>
      )}
    </div>
  );
}
