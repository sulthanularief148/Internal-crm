"use client";

import React, { useState } from 'react';
import { apiClient } from "@/lib/apiClient";
import { CompanyResearch } from '../../../types/crm-intelligence';

export default function CompanyResearchIntake({ token, onSuccess }: { token: string; onSuccess: (company: CompanyResearch) => void }) {
  const [companyName, setCompanyName] = useState<string>('');
  const [website, setWebsite] = useState<string>('');
  const [industry, setIndustry] = useState<string>('');
  const [tier, setTier] = useState<string>('Tier 2');
  const [country, setCountry] = useState<string>('');
  const [state, setState] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [companySize, setCompanySize] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [linkedinCompany, setLinkedinCompany] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const handleResetForm = () => {
    setCompanyName('');
    setWebsite('');
    setIndustry('');
    setTier('Tier 2');
    setCountry('');
    setState('');
    setCity('');
    setCompanySize('');
    setPhone('');
    setEmail('');
    setLinkedinCompany('');
    setNotes('');
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !website) {
      alert('Company Name and Website URL are required.');
      return;
    }

    try {
      const res = await apiClient.fetch('/api/company-research', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          company_name: companyName.trim(),
          website: website.trim(),
          industry: industry.trim(),
          tier,
          country: country.trim(),
          state: state.trim(),
          city: city.trim(),
          company_size: companySize.trim(),
          phone: phone.trim(),
          email: email.trim(),
          linkedin_company: linkedinCompany.trim(),
          notes: notes.trim()
        })
      });

      if (res.ok) {
        const data = await res.json();
        onSuccess(data.company);
        handleResetForm();
        alert('Company profile cataloged successfully!');
      } else {
        const err = await res.json();
        alert(err.message || 'Error saving company.');
      }
    } catch {
      alert('Connection error saving company.');
    }
  };

  return (
    <div className="lg:col-span-4 p-6 bg-[var(--card)]/90 border border-[var(--border)] rounded-3xl space-y-6">
      <div>
        <h3 className="font-display font-black text-sm text-[var(--color-text-primary)]">Company Research Intake</h3>
        <p className="text-[11px] text-[var(--color-text-secondary)] mt-1">Manual intake before running diagnostic audits.</p>
      </div>

      <form onSubmit={handleSaveCompany} className="space-y-4 text-xs font-semibold text-[var(--color-text-secondary)]">
        <div className="space-y-1">
          <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Company Name *</label>
          <input type="text" required placeholder="e.g. Acme Corporation" value={companyName} onChange={e => setCompanyName(e.target.value)} className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold" />
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Website URL *</label>
          <input type="text" required placeholder="e.g. acme.com" value={website} onChange={e => setWebsite(e.target.value)} className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Industry</label>
            <input type="text" placeholder="e.g. Technology" value={industry} onChange={e => setIndustry(e.target.value)} className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold" />
          </div>
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Classification Tier</label>
            <select value={tier} onChange={e => setTier(e.target.value)} className="w-full px-3 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold cursor-pointer">
              <option value="Tier 1">Tier 1 (Enterprise)</option>
              <option value="Tier 2">Tier 2 (Mid-Market)</option>
              <option value="Tier 3">Tier 3 (Growth SMB)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Country</label>
            <input type="text" placeholder="US" value={country} onChange={e => setCountry(e.target.value)} className="w-full px-3 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold" />
          </div>
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">State</label>
            <input type="text" placeholder="NY" value={state} onChange={e => setState(e.target.value)} className="w-full px-3 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold" />
          </div>
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">City</label>
            <input type="text" placeholder="New York" value={city} onChange={e => setCity(e.target.value)} className="w-full px-3 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Company Size</label>
            <input type="text" placeholder="e.g. 50-200" value={companySize} onChange={e => setCompanySize(e.target.value)} className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold" />
          </div>
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Corporate Phone</label>
            <input type="text" placeholder="Phone coordinates" value={phone} onChange={e => setPhone(e.target.value)} className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold" />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Contact Email</label>
          <input type="email" placeholder="contact@acme.com" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold" />
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">LinkedIn URL</label>
          <input type="url" placeholder="https://linkedin.com/company/acme" value={linkedinCompany} onChange={e => setLinkedinCompany(e.target.value)} className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold" />
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Internal Notes / Source Context</label>
          <textarea rows={3} placeholder="Discovered via trade show event..." value={notes} onChange={e => setNotes(e.target.value)} className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold resize-none"></textarea>
        </div>

        <button type="submit" className="w-full mt-4 flex items-center justify-center gap-2 px-6 py-3 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(37,99,235,0.4)] hover:shadow-[0_0_25px_rgba(37,99,235,0.6)]">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          Initialize Corporate Workspace
        </button>
      </form>
    </div>
  );
}
