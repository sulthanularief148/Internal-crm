"use client";

import React, { useState, useEffect } from 'react';
import { 
  FileText, Search, Plus, Printer, RefreshCw, Trash2, 
  Briefcase, CheckCircle, Copy, FilePlus, DollarSign, Edit
} from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

interface CrmQuotationsWorkspaceProps {
  token: string;
  researches: any[];
}

interface Quotation {
  id: number;
  company_research_id: number;
  quotation_number: string;
  version: number;
  status: string;
  prepared_by: string;
  prepared_date: string;
  expiry_date: string;
  currency: string;
  subtotal: number;
  tax_total: number;
  discount_total: number;
  grand_total: number;
  notes: string;
  created_at: string;
}

interface QuotationItem {
  id?: number;
  service_name: string;
  description: string;
  quantity: number;
  unit: string;
  unit_price: number;
  discount: number;
  tax: number;
  total: number;
  sort_order: number;
}

interface QuotationMilestone {
  id?: number;
  description: string;
  percentage: number;
  amount: number;
  due_date: string;
  sort_order: number;
}

export default function CrmQuotationsWorkspace({ token, researches }: CrmQuotationsWorkspaceProps) {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [catalog, setCatalog] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showBuilder, setShowBuilder] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Form states
  const [formCompanyId, setFormCompanyId] = useState<number | ''>('');
  const [formStatus, setFormStatus] = useState('Draft');
  const [formCurrency, setFormCurrency] = useState('USD');
  const [formPreparedBy, setFormPreparedBy] = useState('Admin');
  const [formExpiryDate, setFormExpiryDate] = useState('');
  const [formNotes, setFormNotes] = useState('');
  
  const [items, setItems] = useState<QuotationItem[]>([]);
  const [milestones, setMilestones] = useState<QuotationMilestone[]>([]);
  
  // Selected for print
  const [printDoc, setPrintDoc] = useState<Quotation | null>(null);

  useEffect(() => {
    fetchQuotations();
    fetchCatalog();
  }, [token]);

  // Auto-inherit data when company is selected
  useEffect(() => {
    if (formCompanyId && showBuilder) {
      apiClient.fetch(`/api/commercial/inherit-quotation?companyResearchId=${formCompanyId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.inheritedData) {
          if (data.inheritedData.notes) setFormNotes(data.inheritedData.notes);
          if (data.inheritedData.items && data.inheritedData.items.length > 0) setItems(data.inheritedData.items);
          if (data.inheritedData.milestones && data.inheritedData.milestones.length > 0) setMilestones(data.inheritedData.milestones);
        }
      })
      .catch(console.error);
    }
  }, [formCompanyId, showBuilder, token]);

  const fetchQuotations = async () => {
    try {
      const res = await apiClient.fetch('/api/quotations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setQuotations(data.quotations || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchCatalog = async () => {
    try {
      const res = await apiClient.fetch('/api/pricing-catalog', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setCatalog(data.catalog || []);
    } catch (e) {
      console.error(e);
    }
  };

  const resetForm = () => {
    setFormCompanyId('');
    setFormStatus('Draft');
    setFormCurrency('USD');
    setFormExpiryDate('');
    setFormNotes('');
    setItems([]);
    setMilestones([]);
    setShowBuilder(false);
  };

  // Mathematics
  const subtotal = items.reduce((acc, curr) => acc + (curr.quantity * curr.unit_price), 0);
  const totalDiscount = items.reduce((acc, curr) => acc + (curr.quantity * curr.unit_price * (curr.discount / 100)), 0);
  const taxableAmount = subtotal - totalDiscount;
  const totalTax = items.reduce((acc, curr) => {
    const itemSub = curr.quantity * curr.unit_price;
    const itemDiscount = itemSub * (curr.discount / 100);
    const itemTax = (itemSub - itemDiscount) * (curr.tax / 100);
    return acc + itemTax;
  }, 0);
  const grandTotal = taxableAmount + totalTax;

  const handleSaveQuotation = async () => {
    if (!formCompanyId) return alert('Select a company');
    setLoading(true);
    
    // 1. Create Quotation
    const qRes = await apiClient.fetch('/api/quotations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        company_research_id: formCompanyId,
        quotation_number: `QT-${Date.now().toString().slice(-6)}`,
        status: formStatus,
        prepared_by: formPreparedBy,
        prepared_date: new Date().toISOString().split('T')[0],
        expiry_date: formExpiryDate,
        currency: formCurrency,
        subtotal,
        tax_total: totalTax,
        discount_total: totalDiscount,
        grand_total: grandTotal,
        notes: formNotes
      })
    });
    const qData = await qRes.json();
    
    if (qData.success) {
      // 2. Save Items
      const formattedItems = items.map((i, idx) => ({
        ...i,
        total: (i.quantity * i.unit_price) * (1 - i.discount/100) * (1 + i.tax/100),
        sort_order: idx
      }));
      await apiClient.fetch('/api/quotation-items', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ quotation_id: qData.id, items: formattedItems })
      });

      // 3. Save Milestones
      const formattedMilestones = milestones.map((m, idx) => ({
        ...m,
        amount: grandTotal * (m.percentage / 100),
        sort_order: idx
      }));
      await apiClient.fetch('/api/quotation-milestones', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ quotation_id: qData.id, milestones: formattedMilestones })
      });

      fetchQuotations();
      resetForm();
    }
    setLoading(false);
  };

  const handleStatusChange = async (id: number, newStatus: string) => {
    await apiClient.fetch('/api/quotations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ id, status: newStatus })
    });
    fetchQuotations();
  };

  // PDF trigger logic
  const handlePrint = async (doc: Quotation) => {
    // Fetch items and milestones for this doc before printing
    try {
      const [iRes, mRes] = await Promise.all([
        apiClient.fetch(`/api/quotation-items?quotation_id=${doc.id}`, { headers: { 'Authorization': `Bearer ${token}` } }),
        apiClient.fetch(`/api/quotation-milestones?quotation_id=${doc.id}`, { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      const iData = await iRes.json();
      const mData = await mRes.json();
      
      if (iData.success) setItems(iData.items);
      if (mData.success) setMilestones(mData.milestones);
      
      setPrintDoc(doc);
      setTimeout(() => {
        window.print();
        setPrintDoc(null);
        setItems([]);
        setMilestones([]);
      }, 500);
    } catch (e) {
      console.error(e);
    }
  };

  // KPIs
  const totalQ = quotations.length;
  const approvedQ = quotations.filter(q => q.status === 'Approved').length;
  const totalValue = quotations.reduce((a, b) => a + Number(b.grand_total), 0);
  const avgValue = totalQ > 0 ? Math.round(totalValue / totalQ) : 0;
  const conversion = totalQ > 0 ? Math.round((approvedQ / totalQ) * 100) : 0;

  const filteredQuotations = quotations.filter(q => {
    const comp = researches.find(r => r.id === q.company_research_id);
    const qStr = searchQuery.toLowerCase();
    const matchSearch = q.quotation_number.toLowerCase().includes(qStr) || 
                       (comp?.company_name || '').toLowerCase().includes(qStr);
    const matchStatus = statusFilter === 'All' || q.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#1a1f2e] p-4 rounded border border-white/5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400">
            <FileText size={18} />
          </div>
          <div>
            <div className="text-[10px] text-[var(--color-text-secondary)] uppercase tracking-wider font-mono">Total Quotations</div>
            <div className="text-xl font-bold text-white">{totalQ}</div>
          </div>
        </div>
        <div className="bg-[#1a1f2e] p-4 rounded border border-white/5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <CheckCircle size={18} />
          </div>
          <div>
            <div className="text-[10px] text-[var(--color-text-secondary)] uppercase tracking-wider font-mono">Approved</div>
            <div className="text-xl font-bold text-white">{approvedQ}</div>
          </div>
        </div>
        <div className="bg-[#1a1f2e] p-4 rounded border border-white/5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400">
            <DollarSign size={18} />
          </div>
          <div>
            <div className="text-[10px] text-[var(--color-text-secondary)] uppercase tracking-wider font-mono">Avg Value</div>
            <div className="text-xl font-bold text-white">${avgValue.toLocaleString()}</div>
          </div>
        </div>
        <div className="bg-[#1a1f2e] p-4 rounded border border-white/5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-400">
            <Briefcase size={18} />
          </div>
          <div>
            <div className="text-[10px] text-[var(--color-text-secondary)] uppercase tracking-wider font-mono">Conversion</div>
            <div className="text-xl font-bold text-white">{conversion}%</div>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-[#1a1f2e] p-3 rounded border border-white/5">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)]" />
            <input 
              type="text" 
              placeholder="Search quotations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#0f121b] border border-white/10 rounded pl-9 pr-4 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 w-[250px]"
            />
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#0f121b] border border-white/10 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
          >
            <option value="All">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Internal Review">Internal Review</option>
            <option value="Ready">Ready</option>
            <option value="Shared">Shared</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Expired">Expired</option>
          </select>
        </div>
        <button 
          onClick={() => setShowBuilder(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-xs font-semibold transition"
        >
          <Plus size={14} />
          Create Quotation
        </button>
      </div>

      {/* Main Table */}
      <div className="bg-[#1a1f2e] rounded border border-white/5 overflow-hidden">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#0f121b] text-[var(--color-text-secondary)] font-mono uppercase tracking-wider text-[10px]">
            <tr>
              <th className="px-4 py-3">Quotation #</th>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Value</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-[var(--color-text-primary)]">
            {filteredQuotations.map(q => {
              const comp = researches.find(r => r.id === q.company_research_id);
              return (
                <tr key={q.id} className="hover:bg-white/5 transition">
                  <td className="px-4 py-3 font-mono text-blue-400 font-bold flex items-center gap-2">
                    <FileText size={12} />
                    {q.quotation_number} <span className="text-[9px] text-[var(--color-text-secondary)] border border-white/10 rounded px-1">v{q.version}</span>
                  </td>
                  <td className="px-4 py-3 font-semibold">{comp?.company_name || 'Unknown'}</td>
                  <td className="px-4 py-3 font-mono">{q.currency} {Number(q.grand_total).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <select 
                      value={q.status}
                      onChange={(e) => handleStatusChange(q.id, e.target.value)}
                      className={`bg-transparent border border-white/10 rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wider
                        ${q.status === 'Approved' ? 'text-emerald-400 border-emerald-400/30' : ''}
                        ${q.status === 'Draft' ? 'text-gray-400' : ''}
                        ${q.status === 'Shared' ? 'text-blue-400 border-blue-400/30' : ''}
                        ${q.status === 'Rejected' ? 'text-red-400 border-red-400/30' : ''}
                      `}
                    >
                      <option className="bg-[#0f121b] text-white" value="Draft">Draft</option>
                      <option className="bg-[#0f121b] text-white" value="Internal Review">Internal Review</option>
                      <option className="bg-[#0f121b] text-white" value="Ready">Ready</option>
                      <option className="bg-[#0f121b] text-white" value="Shared">Shared</option>
                      <option className="bg-[#0f121b] text-white" value="Approved">Approved</option>
                      <option className="bg-[#0f121b] text-white" value="Rejected">Rejected</option>
                      <option className="bg-[#0f121b] text-white" value="Expired">Expired</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">{q.created_at.split('T')[0]}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handlePrint(q)} className="p-1.5 bg-white/5 hover:bg-blue-500/20 hover:text-blue-400 rounded transition text-[var(--color-text-secondary)]" title="Print/Export PDF">
                        <Printer size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredQuotations.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[var(--color-text-secondary)] italic">
                  No quotations found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Builder Modal */}
      {showBuilder && (
        <div className="fixed inset-0 bg-black/80 z-50 flex justify-end">
          <div className="w-full max-w-4xl bg-[#0f121b] h-full border-l border-white/10 flex flex-col animate-slide-in-right">
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-[#1a1f2e]">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <FilePlus size={18} className="text-blue-400" />
                Quotation Builder
              </h2>
              <button onClick={resetForm} className="text-[var(--color-text-secondary)] hover:text-white">✕</button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 space-y-8">
              {/* Meta Info */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase">Company</label>
                  <select value={formCompanyId} onChange={e => setFormCompanyId(Number(e.target.value))} className="w-full bg-[#1a1f2e] border border-white/10 rounded px-3 py-1.5 text-xs text-white">
                    <option value="">Select Company...</option>
                    {researches.map(r => <option key={r.id} value={r.id}>{r.company_name}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase">Currency</label>
                  <select value={formCurrency} onChange={e => setFormCurrency(e.target.value)} className="w-full bg-[#1a1f2e] border border-white/10 rounded px-3 py-1.5 text-xs text-white">
                    <option value="USD">USD ($)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="AED">AED (د.إ)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-[var(--color-text-secondary)] uppercase">Expiry Date</label>
                  <input type="date" value={formExpiryDate} onChange={e => setFormExpiryDate(e.target.value)} className="w-full bg-[#1a1f2e] border border-white/10 rounded px-3 py-1.5 text-xs text-white" />
                </div>
              </div>

              {/* Line Items */}
              <div className="space-y-4">
                <div className="flex justify-between items-end border-b border-white/10 pb-2">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Line Items</h3>
                  <button onClick={() => setItems([...items, { service_name: '', description: '', quantity: 1, unit: 'Fixed', unit_price: 0, discount: 0, tax: 0, total: 0, sort_order: items.length }])} className="text-[10px] bg-blue-500/20 text-blue-400 px-3 py-1 rounded border border-blue-500/30 uppercase font-bold hover:bg-blue-500/40">
                    + Add Item
                  </button>
                </div>
                <div className="space-y-2">
                  {items.map((item, idx) => (
                    <div key={idx} className="bg-[#1a1f2e] p-3 rounded border border-white/5 flex gap-3 items-start">
                      <div className="flex-1 space-y-2">
                        <div className="flex gap-2">
                          <input placeholder="Service Name" value={item.service_name} onChange={e => {const n=[...items]; n[idx].service_name = e.target.value; setItems(n);}} className="flex-1 bg-[#0f121b] border border-white/10 rounded px-2 py-1 text-xs text-white" />
                          <input placeholder="Unit (e.g. Hrs, Fixed)" value={item.unit} onChange={e => {const n=[...items]; n[idx].unit = e.target.value; setItems(n);}} className="w-24 bg-[#0f121b] border border-white/10 rounded px-2 py-1 text-xs text-white" />
                        </div>
                        <input placeholder="Description" value={item.description} onChange={e => {const n=[...items]; n[idx].description = e.target.value; setItems(n);}} className="w-full bg-[#0f121b] border border-white/10 rounded px-2 py-1 text-xs text-[var(--color-text-secondary)]" />
                      </div>
                      <div className="w-20 space-y-1">
                        <label className="text-[9px] text-[var(--color-text-secondary)] uppercase">Qty</label>
                        <input type="number" value={item.quantity} onChange={e => {const n=[...items]; n[idx].quantity = Number(e.target.value); setItems(n);}} className="w-full bg-[#0f121b] border border-white/10 rounded px-2 py-1 text-xs text-white" />
                      </div>
                      <div className="w-24 space-y-1">
                        <label className="text-[9px] text-[var(--color-text-secondary)] uppercase">Price</label>
                        <input type="number" value={item.unit_price} onChange={e => {const n=[...items]; n[idx].unit_price = Number(e.target.value); setItems(n);}} className="w-full bg-[#0f121b] border border-white/10 rounded px-2 py-1 text-xs text-white" />
                      </div>
                      <div className="w-16 space-y-1">
                        <label className="text-[9px] text-[var(--color-text-secondary)] uppercase">Tax %</label>
                        <input type="number" value={item.tax} onChange={e => {const n=[...items]; n[idx].tax = Number(e.target.value); setItems(n);}} className="w-full bg-[#0f121b] border border-white/10 rounded px-2 py-1 text-xs text-white" />
                      </div>
                      <button onClick={() => setItems(items.filter((_, i) => i !== idx))} className="mt-5 p-1.5 text-red-400 hover:bg-red-400/10 rounded transition">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  {items.length === 0 && <p className="text-xs text-[var(--color-text-secondary)] italic">No items added. Add a custom item or import from catalog.</p>}
                </div>
              </div>

              {/* Milestones */}
              <div className="space-y-4">
                <div className="flex justify-between items-end border-b border-white/10 pb-2">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Payment Schedule</h3>
                  <button onClick={() => setMilestones([...milestones, { description: 'Milestone', percentage: 0, amount: 0, due_date: '', sort_order: milestones.length }])} className="text-[10px] bg-purple-500/20 text-purple-400 px-3 py-1 rounded border border-purple-500/30 uppercase font-bold hover:bg-purple-500/40">
                    + Add Milestone
                  </button>
                </div>
                <div className="space-y-2">
                  {milestones.map((m, idx) => (
                    <div key={idx} className="bg-[#1a1f2e] p-3 rounded border border-white/5 flex gap-3 items-center">
                      <input placeholder="Description (e.g. Advance, Upon UAT)" value={m.description} onChange={e => {const n=[...milestones]; n[idx].description = e.target.value; setMilestones(n);}} className="flex-1 bg-[#0f121b] border border-white/10 rounded px-2 py-1 text-xs text-white" />
                      <div className="w-24 relative">
                        <input type="number" value={m.percentage} onChange={e => {const n=[...milestones]; n[idx].percentage = Number(e.target.value); setMilestones(n);}} className="w-full bg-[#0f121b] border border-white/10 rounded px-2 py-1 text-xs text-white pr-6" />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-[var(--color-text-secondary)]">%</span>
                      </div>
                      <button onClick={() => setMilestones(milestones.filter((_, i) => i !== idx))} className="p-1.5 text-red-400 hover:bg-red-400/10 rounded transition">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  {milestones.reduce((acc, m) => acc + m.percentage, 0) !== 100 && milestones.length > 0 && (
                    <p className="text-[10px] text-red-400 font-mono">Warning: Milestones do not add up to 100% (Currently {milestones.reduce((acc, m) => acc + m.percentage, 0)}%)</p>
                  )}
                </div>
              </div>

              {/* Totals */}
              <div className="flex justify-end pt-6 border-t border-white/10">
                <div className="w-64 space-y-2 text-xs font-mono">
                  <div className="flex justify-between text-[var(--color-text-secondary)]"><span>Subtotal:</span> <span>{formCurrency} {subtotal.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</span></div>
                  <div className="flex justify-between text-red-400"><span>Discount:</span> <span>- {formCurrency} {totalDiscount.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</span></div>
                  <div className="flex justify-between text-yellow-500"><span>Tax:</span> <span>+ {formCurrency} {totalTax.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</span></div>
                  <div className="flex justify-between text-lg font-black text-white pt-2 border-t border-white/10"><span>Total:</span> <span>{formCurrency} {grandTotal.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</span></div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-white/10 bg-[#1a1f2e] flex justify-end gap-3">
              <button onClick={resetForm} className="px-4 py-2 text-xs font-semibold text-[var(--color-text-secondary)] hover:text-white transition">Cancel</button>
              <button onClick={handleSaveQuotation} disabled={loading || !formCompanyId} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold rounded shadow-lg shadow-blue-500/20 transition">
                {loading ? 'Saving...' : 'Generate Quotation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden Print Layout (A4 Format) */}
      {printDoc && (
        <div className="hidden print:block fixed inset-0 bg-white z-[9999] p-[20mm] text-black w-[210mm] min-h-[297mm]">
          <div className="flex justify-between items-start border-b-2 border-blue-600 pb-6 mb-8">
            <div>
              <h1 className="text-4xl font-black text-blue-900 tracking-tighter">QUOTATION</h1>
              <p className="text-sm text-gray-500 font-mono mt-2 font-bold">{printDoc.quotation_number} (v{printDoc.version})</p>
            </div>
            <div className="text-right">
              <img src="/webfarm-logo-dark.png" alt="Logo" className="h-10 ml-auto mb-2 opacity-90 invert grayscale" />
              <p className="text-[10px] font-mono text-gray-500">
                123 Tech Avenue, Silicon District<br />
                hello@webfarm.tech<br />
                +1 (555) 123-4567
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-12">
            <div>
              <h4 className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mb-2 border-b border-gray-200 pb-1">Prepared For</h4>
              <p className="text-base font-bold text-gray-900">{researches.find(r => r.id === printDoc.company_research_id)?.company_name}</p>
            </div>
            <div className="text-right">
              <h4 className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mb-2 border-b border-gray-200 pb-1">Details</h4>
              <p className="text-xs text-gray-600"><strong>Date:</strong> {printDoc.prepared_date}</p>
              <p className="text-xs text-gray-600"><strong>Expiry:</strong> {printDoc.expiry_date}</p>
              <p className="text-xs text-gray-600"><strong>Currency:</strong> {printDoc.currency}</p>
            </div>
          </div>

          <table className="w-full text-xs text-left mb-12 border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-900 uppercase font-bold text-[10px]">
                <th className="p-3 border border-gray-300">Service Description</th>
                <th className="p-3 border border-gray-300 text-center">Qty</th>
                <th className="p-3 border border-gray-300 text-right">Unit Price</th>
                <th className="p-3 border border-gray-300 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map(i => (
                <tr key={i.id} className="border-b border-gray-200">
                  <td className="p-3 border border-gray-300">
                    <div className="font-bold text-sm text-gray-900">{i.service_name}</div>
                    <div className="text-gray-500 text-[10px] mt-1">{i.description}</div>
                  </td>
                  <td className="p-3 border border-gray-300 text-center font-mono">{i.quantity} <span className="text-[9px] text-gray-400">{i.unit}</span></td>
                  <td className="p-3 border border-gray-300 text-right font-mono">{Number(i.unit_price).toLocaleString()}</td>
                  <td className="p-3 border border-gray-300 text-right font-mono font-bold">{(i.quantity * i.unit_price).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-between items-start mb-12">
            <div className="w-1/2 pr-8">
              {milestones.length > 0 && (
                <>
                  <h4 className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mb-3 border-b border-gray-200 pb-1">Payment Milestones</h4>
                  <div className="space-y-2">
                    {milestones.map((m, idx) => (
                      <div key={idx} className="flex justify-between text-xs border-b border-dashed border-gray-200 pb-1">
                        <span className="text-gray-600">{m.description} ({m.percentage}%)</span>
                        <span className="font-mono font-bold text-gray-900">{printDoc.currency} {Number(m.amount).toLocaleString(undefined, {minimumFractionDigits:2})}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
            
            <div className="w-1/3 bg-gray-50 p-4 rounded-lg border border-gray-200 text-right space-y-2 font-mono text-xs">
              <div className="flex justify-between text-gray-500"><span>Subtotal:</span> <span>{printDoc.currency} {Number(printDoc.subtotal).toLocaleString(undefined, {minimumFractionDigits:2})}</span></div>
              <div className="flex justify-between text-gray-500"><span>Discount:</span> <span>- {printDoc.currency} {Number(printDoc.discount_total).toLocaleString(undefined, {minimumFractionDigits:2})}</span></div>
              <div className="flex justify-between text-gray-500"><span>Tax:</span> <span>+ {printDoc.currency} {Number(printDoc.tax_total).toLocaleString(undefined, {minimumFractionDigits:2})}</span></div>
              <div className="flex justify-between text-lg font-black text-blue-900 pt-3 border-t-2 border-gray-300 mt-2">
                <span>Total:</span> <span>{printDoc.currency} {Number(printDoc.grand_total).toLocaleString(undefined, {minimumFractionDigits:2})}</span>
              </div>
            </div>
          </div>

          <div className="mt-16 pt-8 border-t border-gray-200">
            <h4 className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mb-3">Acceptance</h4>
            <div className="flex justify-between items-end mt-12">
              <div className="w-64 border-t-2 border-gray-900 pt-2 text-center text-xs font-bold text-gray-900">For WebFarm Technology</div>
              <div className="w-64 border-t-2 border-gray-900 pt-2 text-center text-xs font-bold text-gray-900">Client Signature</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
