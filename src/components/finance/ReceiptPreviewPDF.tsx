"use client";

import React, { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export default function ReceiptPreviewPDF({ payment, onClose }: { payment: any, onClose: () => void }) {
  const [allocations, setAllocations] = useState<any[]>([]);

  useEffect(() => {
    if (payment?.id) {
      apiClient.fetch(`/api/finance/payment-allocations?payment_id=${payment.id}`)
        .then(res => res.json())
        .then(data => setAllocations(data || []))
        .catch(console.error);
    }
  }, [payment]);

  const handlePrint = () => {
    window.print();
  };

  if (!payment) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-50 overflow-y-auto flex items-start justify-center p-8 backdrop-blur-sm">
      <div className="w-full max-w-4xl flex flex-col gap-4">
        {/* Actions bar (hidden in print) */}
        <div className="flex justify-between items-center bg-[#1a1f2e] p-4 rounded-xl border border-white/10 print:hidden shadow-2xl">
          <div className="flex items-center gap-4">
            <button onClick={onClose} className="text-gray-400 hover:text-white transition px-4 py-2 border border-white/10 rounded-lg">Cancel</button>
          </div>
          <button onClick={handlePrint} className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition">
            <Download className="w-4 h-4" /> Download PDF / Print
          </button>
        </div>

        {/* A4 Paper Document */}
        <div className="bg-white w-[210mm] min-h-[297mm] mx-auto p-12 shadow-2xl relative text-black print:w-full print:h-screen print:m-0 print:p-8 print:shadow-none print:border-none">
          {/* Header */}
          <div className="flex justify-between items-start border-b-2 border-emerald-600 pb-8 mb-8">
            <div>
              <div className="text-3xl font-black text-emerald-600 tracking-tighter mb-2">WebFarm</div>
              <p className="text-sm text-gray-500">BusinessOS Platform</p>
              <div className="mt-4 text-sm text-gray-600">
                <p>123 Tech Avenue</p>
                <p>Silicon Valley, CA 94025</p>
                <p>billing@webfarm.tech</p>
              </div>
            </div>
            <div className="text-right">
              <h1 className="text-4xl font-light text-gray-800 tracking-wider mb-4 uppercase">RECEIPT</h1>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <span className="text-gray-500 font-medium">Receipt No:</span>
                <span className="font-bold text-gray-800">{payment.reference_number}</span>
                
                <span className="text-gray-500 font-medium">Date:</span>
                <span className="font-bold text-gray-800">{payment.payment_date}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-12">
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Received From</h3>
              <p className="font-bold text-lg text-gray-800">Customer {payment.customer_id || 'N/A'}</p>
            </div>
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Payment Details</h3>
              <div className="text-sm text-gray-600 space-y-1">
                <p><span className="font-bold">Method:</span> Provider #{payment.method_id}</p>
                <p><span className="font-bold">Status:</span> {payment.status}</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center mb-12">
            <h2 className="text-xl text-gray-600 mb-2">Amount Received</h2>
            <div className="text-5xl font-light text-emerald-600">
              {payment.currency} {Number(payment.amount).toLocaleString()}
            </div>
          </div>

          <div className="mb-12">
            <h3 className="text-sm font-bold text-gray-800 border-b border-gray-200 pb-2 mb-4">Payment Allocations</h3>
            {allocations.length > 0 ? (
              <div className="space-y-2">
                {allocations.map(alloc => (
                  <div key={alloc.id} className="flex justify-between text-sm text-gray-600 border-b border-gray-100 pb-2">
                    <span>Invoice #{alloc.invoice_id}</span>
                    <span className="font-bold text-gray-800">{payment.currency} {Number(alloc.amount_allocated).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-600">Unallocated or single invoice (Invoice #{payment.invoice_id})</p>
            )}
          </div>

          <div className="mb-12">
            <h3 className="text-sm font-bold text-gray-800 border-b border-gray-200 pb-2 mb-4">Notes / Remarks</h3>
            <p className="text-sm text-gray-600">{payment.notes || 'Thank you for your payment.'}</p>
          </div>

          <div className="mt-24 flex justify-between items-end border-t border-gray-200 pt-8">
            <div className="text-center">
              <div className="w-48 border-b-2 border-gray-800 mb-2"></div>
              <p className="text-sm font-bold text-gray-600">Authorized Signature</p>
            </div>
            <div className="text-sm text-gray-500 text-right">
              <p>Generated by WebFarm Finance Engine</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
