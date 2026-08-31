"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Receipt, DollarSign, Calendar, UploadCloud, Tag, Building, Hash } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export default function ExpenseBuilder({ onBack }: { onBack: () => void }) {
  const [vendors, setVendors] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    vendor_id: '',
    category_id: '',
    project_id: '',
    department: '',
    currency: 'USD',
    amount: '',
    tax_amount: '',
    payment_status: 'Unpaid',
    expense_date: new Date().toISOString().split('T')[0],
    description: '',
    reference_number: '',
    notes: '',
    status: 'Submitted'
  });
  
  const [attachments, setAttachments] = useState<{name: string, url: string}[]>([]);
  const [newAttachmentUrl, setNewAttachmentUrl] = useState('');
  const [newAttachmentName, setNewAttachmentName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    apiClient.fetch('/api/finance/vendors').then(res => res.json()).then(data => setVendors(data || []));
    apiClient.fetch('/api/finance/expense-categories').then(res => res.json()).then(data => setCategories(data || []));
    apiClient.fetch('/api/projects').then(res => res.json()).then(data => setProjects(data || [])).catch(() => {});
  }, []);

  const addAttachment = () => {
    if (newAttachmentUrl && newAttachmentName) {
      setAttachments([...attachments, { name: newAttachmentName, url: newAttachmentUrl }]);
      setNewAttachmentUrl('');
      setNewAttachmentName('');
    }
  };

  const handleSave = async () => {
    if (!formData.amount || !formData.description) {
      alert("Amount and Description are required.");
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        vendor_id: formData.vendor_id ? Number(formData.vendor_id) : null,
        category_id: formData.category_id ? Number(formData.category_id) : null,
        amount: Number(formData.amount),
        tax_amount: Number(formData.tax_amount || 0)
      };

      const res = await apiClient.fetch('/api/finance/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (data.success) {
        // Save attachments
        for (const att of attachments) {
          await apiClient.fetch('/api/finance/expense-attachments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              expense_id: data.id,
              file_name: att.name,
              file_url: att.url,
              uploaded_by: 'Admin'
            })
          });
        }
        
        alert('Expense recorded successfully!');
        onBack();
      } else {
        alert('Failed to save expense: ' + data.error);
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-white">Record Expense</h2>
            <p className="text-sm text-gray-400">Log a new company or project expense</p>
          </div>
        </div>
        <button onClick={handleSave} disabled={isSaving} className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2">
          <Save className="w-4 h-4" /> {isSaving ? 'Saving...' : 'Submit Expense'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 bg-[#0a0c10] border border-white/5 rounded-xl p-6 space-y-6 shadow-xl">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/5 pb-4">
            <Receipt className="w-5 h-5 text-emerald-500"/> Core Details
          </h3>
          
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Description *</label>
            <input 
              type="text" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" 
              placeholder="What was this expense for?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Vendor</label>
              <select value={formData.vendor_id} onChange={e => setFormData({...formData, vendor_id: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500">
                <option value="">-- Internal / No Vendor --</option>
                {vendors.map(v => <option key={v.id} value={v.id}>{v.vendor_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Category</label>
              <select value={formData.category_id} onChange={e => setFormData({...formData, category_id: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500">
                <option value="">-- Uncategorized --</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Amount *</label>
              <div className="relative">
                <DollarSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input 
                  type="number" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-emerald-500" 
                  placeholder="0.00"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Tax Amount</label>
              <input 
                type="number" value={formData.tax_amount} onChange={e => setFormData({...formData, tax_amount: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" 
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Expense Date</label>
              <div className="relative">
                <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input 
                  type="date" value={formData.expense_date} onChange={e => setFormData({...formData, expense_date: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" 
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Reference / Invoice #</label>
              <input 
                type="text" value={formData.reference_number} onChange={e => setFormData({...formData, reference_number: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" 
              />
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Notes</label>
            <textarea 
              value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" 
              placeholder="Internal notes..."
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-[#0a0c10] border border-white/5 rounded-xl p-6 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-white/5 pb-2">
              <Building className="w-4 h-4 text-emerald-500"/> Allocation & Status
            </h3>
            
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Project Allocation</label>
              <select value={formData.project_id} onChange={e => setFormData({...formData, project_id: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500">
                <option value="">-- General / Ops --</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Department</label>
              <input 
                type="text" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500" placeholder="e.g. Marketing" 
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Payment Status</label>
              <select value={formData.payment_status} onChange={e => setFormData({...formData, payment_status: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500">
                <option value="Unpaid">Unpaid</option>
                <option value="Paid">Paid</option>
                <option value="Reimbursed">Reimbursed</option>
              </select>
            </div>
          </div>

          <div className="bg-[#0a0c10] border border-white/5 rounded-xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-white/5 pb-2 mb-4">
              <UploadCloud className="w-4 h-4 text-emerald-500"/> Attachments
            </h3>
            
            <div className="space-y-3 mb-4">
              {attachments.map((att, i) => (
                <div key={i} className="flex justify-between items-center text-sm bg-white/5 px-3 py-2 rounded">
                  <span className="text-gray-300 truncate pr-2">{att.name}</span>
                  <button onClick={() => setAttachments(attachments.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-300">✕</button>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <input 
                type="text" value={newAttachmentName} onChange={e => setNewAttachmentName(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded px-3 py-1.5 text-xs text-white" placeholder="File Name (e.g. Receipt.pdf)"
              />
              <input 
                type="text" value={newAttachmentUrl} onChange={e => setNewAttachmentUrl(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded px-3 py-1.5 text-xs text-white" placeholder="URL / Path"
              />
              <button onClick={addAttachment} className="w-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold py-2 rounded transition">
                + Add Attachment
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
