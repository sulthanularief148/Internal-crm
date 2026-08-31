"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Trash2, BookOpen, Mail, ShieldCheck } from 'lucide-react';

import { Subscriber } from '../../types/crm';

interface CrmSubscribersListProps {
  subscribers: Subscriber[];
  handleExportSubs: () => void;
  handleDeleteSub: (id: number) => Promise<void>;
  deletingSubId?: number | null;
}

export default function CrmSubscribersList({
  subscribers,
  handleExportSubs,
  handleDeleteSub,
  deletingSubId
}: CrmSubscribersListProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="lg:col-span-12 space-y-6 text-left"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white/5 backdrop-blur-3xl p-6 border border-white/10 rounded-[30px] shadow-[0_0_30px_rgba(0,0,0,0.2)] gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-500/20 flex items-center justify-center text-blue-400 shadow-inner">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-black text-xl text-white tracking-tight">Newsletter Mailing Directory</h3>
            <p className="text-sm text-gray-400 font-medium mt-1">Verify double opt-in signups or export mail addresses for campaigns.</p>
          </div>
        </div>
        <button
          onClick={handleExportSubs}
          className="px-6 py-3 rounded-2xl border border-white/10 bg-white/5 text-white hover:bg-white/10 text-sm font-bold flex items-center gap-2 cursor-pointer transition shadow-inner"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {subscribers.length > 0 ? (
        <div className="bg-white/5 backdrop-blur-3xl rounded-[30px] overflow-hidden border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.2)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[800px]">
              <thead>
                <tr className="border-b border-white/10 text-gray-400 font-bold bg-white/5">
                  <th className="p-5 uppercase tracking-widest font-mono text-[10px]">Subscriber ID</th>
                  <th className="p-5 uppercase tracking-widest font-mono text-[10px]">Name</th>
                  <th className="p-5 uppercase tracking-widest font-mono text-[10px]">Email</th>
                  <th className="p-5 uppercase tracking-widest font-mono text-[10px]">Date Enrolled</th>
                  <th className="p-5 uppercase tracking-widest font-mono text-[10px] text-center">Verification</th>
                  <th className="p-5 uppercase tracking-widest font-mono text-[10px] text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-medium text-gray-200">
                <AnimatePresence>
                  {subscribers.map((sub) => (
                    <motion.tr 
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, x: -20 }}
                      key={sub.id} 
                      className="hover:bg-white/5 transition-colors group"
                    >
                      <td className="p-5 font-mono font-bold text-purple-400 text-xs tracking-widest">{sub.subscriber_id}</td>
                      <td className="p-5 font-bold text-white">{sub.name}</td>
                      <td className="p-5 font-mono text-blue-300">{sub.email}</td>
                      <td className="p-5 text-gray-400">{new Date(sub.created_at).toLocaleDateString()}</td>
                      <td className="p-5 text-center">
                        <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold border uppercase tracking-widest flex items-center justify-center gap-1.5 w-max mx-auto ${
                          sub.double_opt_in === 1
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                            : 'bg-orange-500/10 border-orange-500/20 text-orange-400'
                        }`}>
                          {sub.double_opt_in === 1 && <ShieldCheck className="w-3.5 h-3.5" />}
                          {sub.double_opt_in === 1 ? 'Verified' : 'Pending'}
                        </span>
                      </td>
                      <td className="p-5 text-center">
                        <button
                          onClick={() => handleDeleteSub(sub.id)}
                          disabled={deletingSubId === sub.id}
                          className="p-2 text-red-400 hover:bg-red-500/20 rounded-xl transition cursor-pointer disabled:opacity-50 opacity-0 group-hover:opacity-100 focus:opacity-100"
                          title="Delete subscriber"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-20 bg-white/5 backdrop-blur-3xl rounded-[30px] border border-dashed border-white/20 text-gray-400 font-medium space-y-4 shadow-inner"
        >
          <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto shadow-inner">
            <BookOpen className="w-8 h-8 text-blue-400/50" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-white mb-2">No subscribers logged yet</h4>
            <p className="text-sm max-w-sm mx-auto leading-relaxed">Mailing directory updates automatically on frontend registrations and double opt-in confirmations.</p>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
