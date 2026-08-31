"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, CreditCard, Building, Calendar, DollarSign, FileText } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export default function PaymentBuilder({ payment, onBack }: { payment?: any, onBack: () => void }) {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [methods, setMethods] = useState<any[]>([]);
  const [allocations, setAllocations] = useState<any[]>(payment ? [] : [{ id: 1, invoice_id: '', amount: '' }]);
  const [formData, setFormData] = useState({
    customer_id: payment?.customer_id || '',
    project_id: payment?.project_id || '',
    amount: payment?.amount || '',
    currency: payment?.currency || 'USD',
    method_id: payment?.method_id || 1,
    payment_date: payment?.payment_date || new Date().toISOString().split('T')[0],
    reference_number: payment?.reference_number || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
    bank_reference: payment?.bank_reference || '',
    status: payment?.status || 'Completed',
    notes: payment?.notes || '',
    attachments: payment?.attachments || ''
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    apiClient.fetch('/api/finance/invoices')
      .then(res => res.json())
      .then(data => setInvoices(data.filter((inv: any) => inv.status !== 'Paid')))
      .catch(console.error);
      
    apiClient.fetch('/api/finance/payment-methods')
      .then(res => res.json())
      .then(data => {
        if (data.length > 0) setMethods(data);
        else setMethods([{ id: 1, name: 'Bank Transfer' }, { id: 2, name: 'Credit Card' }, { id: 3, name: 'Cash' }]);
      })
      .catch(() => setMethods([{ id: 1, name: 'Bank Transfer' }, { id: 2, name: 'Credit Card' }, { id: 3, name: 'Cash' }]));
  }, []);

  const handleAllocationChange = (index: number, field: string, value: string) => {
    const newAllocs = [...allocations];
    newAllocs[index][field] = value;
    
    // Auto-fill amount if invoice is selected
    if (field === 'invoice_id') {
      const inv = invoices.find(i => i.id.toString() === value);
      if (inv) {
        newAllocs[index].amount = inv.balance;
      }
    }
    
    setAllocations(newAllocs);
    
    // Auto-sum amount
    const total = newAllocs.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
    setFormData({ ...formData, amount: total.toString() });
  };

  const addAllocation = () => {
    setAllocations([...allocations, { id: Date.now(), invoice_id: '', amount: '' }]);
  };

  const removeAllocation = (index: number) => {
    const newAllocs = allocations.filter((_, i) => i !== index);
    setAllocations(newAllocs);
    const total = newAllocs.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
    setFormData({ ...formData, amount: total.toString() });
  };

  const handleSave = async () => {
    if (!formData.amount) {
      alert("Amount is required.");
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        allocations: allocations.filter(a => a.invoice_id && a.amount),
        amount: Number(formData.amount),
        method_id: Number(formData.method_id)
      };

      const res = await apiClient.fetch('/api/finance/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (data.success) {
        
        alert('Payment recorded successfully!');
        onBack();
      } else {
        alert('Failed to save payment: ' + data.error);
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
            <h2 className="text-xl font-bold text-white">{payment ? 'View Payment' : 'Record Payment'}</h2>
            <p className="text-sm text-gray-400">{payment ? 'Payment Details' : 'Record a new incoming payment'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {!payment && (
            <button onClick={handleSave} disabled={isSaving} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2">
              <Save className="w-4 h-4" /> {isSaving ? 'Saving...' : 'Record Payment'}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#0a0c10] border border-white/5 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-emerald-500"/> Transaction Details
          </h3>
          
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Allocations</label>
              {!payment && (
                <button onClick={addAllocation} className="text-emerald-500 hover:text-emerald-400 text-xs font-bold">+ Add Invoice</button>
              )}
            </div>
            
            <div className="space-y-3">
              {allocations.map((alloc, index) => (
                <div key={alloc.id} className="flex gap-3 items-center bg-black/20 p-2 rounded-lg border border-white/5">
                  <select 
                    value={alloc.invoice_id}
                    onChange={(e) => handleAllocationChange(index, 'invoice_id', e.target.value)}
                    disabled={!!payment}
                    className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">-- Select Invoice --</option>
                    {invoices.map(inv => (
                      <option key={inv.id} value={inv.id}>{inv.invoice_number} - Bal: {inv.currency} {Number(inv.balance).toLocaleString()}</option>
                    ))}
                  </select>
                  <input 
                    type="number"
                    placeholder="Amount"
                    value={alloc.amount}
                    onChange={(e) => handleAllocationChange(index, 'amount', e.target.value)}
                    disabled={!!payment}
                    className="w-32 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                  {!payment && allocations.length > 1 && (
                    <button onClick={() => removeAllocation(index)} className="text-red-400 hover:text-red-300 p-1">✕</button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Amount</label>
              <div className="relative">
                <DollarSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input 
                  type="number"
                  value={formData.amount}
                  onChange={e => setFormData({...formData, amount: e.target.value})}
                  disabled={!!payment}
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Payment Method</label>
              <select 
                value={formData.method_id}
                onChange={e => setFormData({...formData, method_id: Number(e.target.value)})}
                disabled={!!payment}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              >
                {methods.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Payment Date</label>
              <div className="relative">
                <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input 
                  type="date"
                  value={formData.payment_date}
                  onChange={e => setFormData({...formData, payment_date: e.target.value})}
                  disabled={!!payment}
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Reference Number</label>
              <input 
                type="text"
                value={formData.reference_number}
                onChange={e => setFormData({...formData, reference_number: e.target.value})}
                disabled={!!payment}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Bank Reference</label>
              <input 
                type="text"
                value={formData.bank_reference}
                onChange={e => setFormData({...formData, bank_reference: e.target.value})}
                disabled={!!payment}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Status</label>
              <select 
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value})}
                disabled={!!payment}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              >
                <option value="Draft">Draft</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Completed">Completed</option>
                <option value="Partially Paid">Partially Paid</option>
                <option value="Failed">Failed</option>
                <option value="Refunded">Refunded</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Notes</label>
            <textarea 
              value={formData.notes}
              onChange={e => setFormData({...formData, notes: e.target.value})}
              disabled={!!payment}
              rows={2}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              placeholder="e.g. Wire transfer confirmation, Check number..."
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Attachments (URLs)</label>
            <input 
              type="text"
              value={formData.attachments}
              onChange={e => setFormData({...formData, attachments: e.target.value})}
              disabled={!!payment}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              placeholder="https://..."
            />
          </div>
        </div>
      </div>
    </div>
  );
}
