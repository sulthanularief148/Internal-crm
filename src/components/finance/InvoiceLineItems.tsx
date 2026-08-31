"use client";

import React from 'react';
import { Plus, Trash2, GripVertical } from 'lucide-react';

interface InvoiceLineItemsProps {
  items: any[];
  onChange: (items: any[]) => void;
  currency: string;
}

export default function InvoiceLineItems({ items, onChange, currency }: InvoiceLineItemsProps) {
  
  const handleAddItem = () => {
    onChange([
      ...items,
      {
        id: 'new-' + Date.now(),
        description: '',
        quantity: 1,
        unit: 'hrs',
        unit_price: 0,
        discount: 0,
        tax: 0,
        total: 0
      }
    ]);
  };

  const handleUpdateItem = (index: number, field: string, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    // Auto calculate total
    if (['quantity', 'unit_price', 'discount', 'tax'].includes(field)) {
      const q = Number(newItems[index].quantity) || 0;
      const p = Number(newItems[index].unit_price) || 0;
      const d = Number(newItems[index].discount) || 0;
      const t = Number(newItems[index].tax) || 0;
      newItems[index].total = (q * p) + t - d;
    }
    
    onChange(newItems);
  };

  const handleRemoveItem = (index: number) => {
    const newItems = [...items];
    newItems.splice(index, 1);
    onChange(newItems);
  };

  return (
    <div className="bg-[#0a0c10] border border-white/5 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
        <h3 className="font-bold text-white">Line Items</h3>
        <button onClick={handleAddItem} className="text-xs font-bold bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-md transition flex items-center gap-1">
          <Plus className="w-3 h-3" /> Add Item
        </button>
      </div>

      <div className="p-4 overflow-x-auto">
        <table className="w-full text-left min-w-[800px]">
          <thead>
            <tr className="text-[10px] text-gray-500 uppercase tracking-widest">
              <th className="w-8 pb-3"></th>
              <th className="pb-3 px-2">Description</th>
              <th className="w-24 pb-3 px-2">Qty</th>
              <th className="w-24 pb-3 px-2">Unit</th>
              <th className="w-32 pb-3 px-2">Price</th>
              <th className="w-24 pb-3 px-2">Tax</th>
              <th className="w-24 pb-3 px-2">Discount</th>
              <th className="w-32 pb-3 px-2 text-right">Total</th>
              <th className="w-12 pb-3"></th>
            </tr>
          </thead>
          <tbody className="space-y-2">
            {items.map((item, idx) => (
              <tr key={item.id || idx} className="group">
                <td className="py-2 cursor-grab text-gray-600 hover:text-gray-400">
                  <GripVertical className="w-4 h-4" />
                </td>
                <td className="px-2 py-2">
                  <input type="text" placeholder="Item description..." value={item.description} onChange={e => handleUpdateItem(idx, 'description', e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:border-blue-500 outline-none" />
                </td>
                <td className="px-2 py-2">
                  <input type="number" value={item.quantity} onChange={e => handleUpdateItem(idx, 'quantity', e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:border-blue-500 outline-none" />
                </td>
                <td className="px-2 py-2">
                  <input type="text" value={item.unit} onChange={e => handleUpdateItem(idx, 'unit', e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:border-blue-500 outline-none" />
                </td>
                <td className="px-2 py-2 relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-xs">{currency}</span>
                  <input type="number" value={item.unit_price} onChange={e => handleUpdateItem(idx, 'unit_price', e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-sm text-white focus:border-blue-500 outline-none" />
                </td>
                <td className="px-2 py-2">
                  <input type="number" value={item.tax} onChange={e => handleUpdateItem(idx, 'tax', e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:border-blue-500 outline-none" />
                </td>
                <td className="px-2 py-2">
                  <input type="number" value={item.discount} onChange={e => handleUpdateItem(idx, 'discount', e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:border-blue-500 outline-none" />
                </td>
                <td className="px-2 py-2 text-right text-sm font-bold text-white">
                  {currency} {Number(item.total).toFixed(2)}
                </td>
                <td className="py-2 text-right">
                  <button onClick={() => handleRemoveItem(idx)} className="p-1.5 rounded-md text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition opacity-0 group-hover:opacity-100">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={9} className="text-center py-8 text-sm text-gray-500">
                  No line items added yet. Click "Add Item" to start building your invoice.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
