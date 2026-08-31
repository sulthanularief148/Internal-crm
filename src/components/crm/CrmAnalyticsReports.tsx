"use client";

import React from 'react';
import { Laptop, Phone, TrendingUp } from 'lucide-react';

import { Lead } from '../../types/crm';

interface CrmAnalyticsReportsProps {
  leads: Lead[];
}

export default function CrmAnalyticsReports({ leads }: CrmAnalyticsReportsProps) {
  const totalSubmissions = leads.length;

  // Calculate Conversion Rate: Leads with Won / Total Leads
  const wonCount = leads.filter(l => l.status === 'Won').length;
  const conversionRate = totalSubmissions > 0
    ? ((wonCount / totalSubmissions) * 100).toFixed(1)
    : '0';

  // Aggregate Countries
  const countryCounts: { [key: string]: number } = {};
  leads.forEach(l => {
    const c = l.country || 'Unknown';
    countryCounts[c] = (countryCounts[c] || 0) + 1;
  });
  const countryList = Object.entries(countryCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // Aggregate Services
  const serviceCounts: { [key: string]: number } = {};
  leads.forEach(l => {
    const s = l.service_required || 'Software Consultation';
    serviceCounts[s] = (serviceCounts[s] || 0) + 1;
  });
  const serviceList = Object.entries(serviceCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // Aggregate Devices
  const deviceCounts: { [key: string]: number } = {};
  leads.forEach(l => {
    const d = l.device || 'Desktop';
    deviceCounts[d] = (deviceCounts[d] || 0) + 1;
  });

  return (
    <div className="lg:col-span-12 space-y-8 animate-fade-in text-left">
      
      {/* Analytical Charts Grids */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* 1. Services breakdown */}
        <div className="glass-panel p-6 rounded-3xl border border-[var(--border)] bg-[var(--card)]/90 space-y-4">
          <h4 className="font-display font-black text-sm text-[var(--color-text-primary)] uppercase tracking-wider">// Most Requested Services</h4>
          <div className="space-y-3">
            {serviceList.length > 0 ? serviceList.map(([srv, count], i) => {
              const pct = totalSubmissions > 0 ? ((count / totalSubmissions) * 100).toFixed(0) : '0';
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[var(--color-text-primary)]">{srv}</span>
                    <span className="text-[var(--color-text-secondary)]">{count} leads ({pct}%)</span>
                  </div>
                  <div className="w-full bg-[var(--input)] h-2 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-[#2563eb] to-[#8b5cf6] h-full rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            }) : <p className="text-xs text-[var(--color-text-secondary)] font-semibold py-8 text-center">No leads recorded to analyze services.</p>}
          </div>
        </div>

        {/* 2. Countries breakdown */}
        <div className="glass-panel p-6 rounded-3xl border border-[var(--border)] bg-[var(--card)]/90 space-y-4">
          <h4 className="font-display font-black text-sm text-[var(--color-text-primary)] uppercase tracking-wider">// Top Lead Locations</h4>
          <div className="space-y-3">
            {countryList.length > 0 ? countryList.map(([ctr, count], i) => {
              const pct = totalSubmissions > 0 ? ((count / totalSubmissions) * 100).toFixed(0) : '0';
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[var(--color-text-primary)]">{ctr}</span>
                    <span className="text-[var(--color-text-secondary)]">{count} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-[var(--input)] h-2 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-[#06b6d4] to-[#2563eb] h-full rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            }) : <p className="text-xs text-[var(--color-text-secondary)] font-semibold py-8 text-center">No leads logged to map country counts.</p>}
          </div>
        </div>

        {/* 3. Devices breakdown */}
        <div className="glass-panel p-6 rounded-3xl border border-[var(--border)] bg-[var(--card)]/90 space-y-4">
          <h4 className="font-display font-black text-sm text-[var(--color-text-primary)] uppercase tracking-wider">// Device & Screen Configurations</h4>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-[var(--input)]/50 rounded-2xl border border-[var(--border)]/60">
              <Laptop className="w-6 h-6 mx-auto text-[#2563eb] mb-1" />
              <span className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase block">Desktop</span>
              <span className="text-base font-black text-[var(--color-text-primary)] mt-1 block">
                {deviceCounts['Desktop'] || 0} leads
              </span>
            </div>
            <div className="p-4 bg-[var(--input)]/50 rounded-2xl border border-[var(--border)]/60">
              <Phone className="w-6 h-6 mx-auto text-[#8b5cf6] mb-1" />
              <span className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase block">Mobile</span>
              <span className="text-base font-black text-[var(--color-text-primary)] mt-1 block">
                {deviceCounts['Mobile'] || 0} leads
              </span>
            </div>
            <div className="p-4 bg-[var(--input)]/50 rounded-2xl border border-[var(--border)]/60">
              <Laptop className="w-6 h-6 mx-auto text-[#06b6d4] mb-1" style={{ transform: 'rotate(90deg)' }} />
              <span className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase block">Tablet</span>
              <span className="text-base font-black text-[var(--color-text-primary)] mt-1 block">
                {deviceCounts['Tablet'] || 0} leads
              </span>
            </div>
          </div>
        </div>

        {/* 4. Sales funnel conversion stage */}
        <div className="glass-panel p-6 rounded-3xl border border-[var(--border)] bg-[var(--card)]/90 space-y-4">
          <h4 className="font-display font-black text-sm text-[var(--color-text-primary)] uppercase tracking-wider">// CRM Funnel Stages</h4>
          <div className="grid grid-cols-2 gap-3 text-xs font-semibold">
            <div className="p-3 bg-[var(--input)]/30 rounded-xl flex justify-between">
              <span className="text-[var(--color-text-secondary)]">Won Projects:</span>
              <span className="text-emerald-500 font-bold">{leads.filter(l => l.status === 'Won').length}</span>
            </div>
            <div className="p-3 bg-[var(--input)]/30 rounded-xl flex justify-between">
              <span className="text-[var(--color-text-secondary)]">Proposals Sent:</span>
              <span className="text-[#2563eb] font-bold">{leads.filter(l => l.status === 'Proposal Sent').length}</span>
            </div>
            <div className="p-3 bg-[var(--input)]/30 rounded-xl flex justify-between">
              <span className="text-[var(--color-text-secondary)]">In Negotiation:</span>
              <span className="text-[#8b5cf6] font-bold">{leads.filter(l => l.status === 'Negotiation').length}</span>
            </div>
            <div className="p-3 bg-[var(--input)]/30 rounded-xl flex justify-between">
              <span className="text-[var(--color-text-secondary)]">Qualified Leads:</span>
              <span className="text-cyan-500 font-bold">{leads.filter(l => l.status === 'Qualified').length}</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
