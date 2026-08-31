"use client";

import React, { useState, useEffect } from 'react';
import { FileText, Download, Printer, Filter } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export default function FinancialReports() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.fetch('/api/finance/reports')
      .then(res => res.json())
      .then(data => {
        setReports(data || []);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  if (loading) {
    return <div className="h-64 flex items-center justify-center text-gray-500 animate-pulse">Loading Financial Reports...</div>;
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in print-wrapper">
      <div className="flex items-center justify-between mb-4 print:hidden">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-gray-400" /> Financial Reports
          </h2>
          <p className="text-sm text-gray-400">Archived reports and automated summaries</p>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 bg-white/5 border border-white/10 rounded text-sm text-gray-300 flex items-center gap-2 hover:bg-white/10">
            <Filter className="w-4 h-4" /> Filter
          </button>
          <button onClick={handlePrint} className="px-3 py-1.5 bg-white/10 border border-white/20 text-white rounded text-sm font-bold flex items-center gap-2 hover:bg-white/20 transition">
            <Printer className="w-4 h-4" /> Print / PDF
          </button>
        </div>
      </div>

      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl overflow-hidden shadow-xl print:border-none print:shadow-none">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-xs text-gray-400 uppercase tracking-wider print:text-black">
                <th className="px-6 py-4 font-semibold">Report ID</th>
                <th className="px-6 py-4 font-semibold">Report Type</th>
                <th className="px-6 py-4 font-semibold">Period</th>
                <th className="px-6 py-4 font-semibold">Generated At</th>
                <th className="px-6 py-4 font-semibold text-center print:hidden">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 print:divide-gray-300">
              {reports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500 text-sm">
                    No reports generated yet.
                  </td>
                </tr>
              ) : (
                reports.map((r: any) => (
                  <tr key={r.id} className="hover:bg-white/[0.02] transition-colors group print:text-black">
                    <td className="px-6 py-4 text-sm font-mono text-gray-400">
                      RPT-{r.id.toString().padStart(5, '0')}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-white print:text-black">
                      {r.report_type.replace('_', ' ')}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300 print:text-black">
                      {r.period}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400 font-mono print:text-black">
                      {new Date(r.generated_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-center print:hidden">
                      <button className="p-1.5 bg-white/5 rounded text-gray-400 hover:text-white hover:bg-white/10 transition">
                        <Download className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
