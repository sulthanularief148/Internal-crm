"use client";

import React, { useRef } from 'react';
import { Printer, Download } from 'lucide-react';

interface InvoicePreviewPDFProps {
  formData: any;
  lineItems: any[];
}

export default function InvoicePreviewPDF({ formData, lineItems }: InvoicePreviewPDFProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const subtotal = lineItems.reduce((acc, curr) => acc + (Number(curr.quantity) * Number(curr.unit_price)), 0);
  const tax = lineItems.reduce((acc, curr) => acc + Number(curr.tax), 0);
  const discount = lineItems.reduce((acc, curr) => acc + Number(curr.discount), 0);
  const total = subtotal + tax - discount;

  return (
    <div className="space-y-6">
      <div className="flex justify-end gap-2 print:hidden">
        <button onClick={handlePrint} className="bg-white hover:bg-gray-100 text-black px-4 py-2 rounded-lg font-bold transition flex items-center gap-2 shadow-xl shadow-white/5">
          <Printer className="w-4 h-4" /> Print PDF
        </button>
      </div>

      <div className="bg-white text-black p-12 max-w-[800px] mx-auto shadow-2xl rounded-sm print:shadow-none print:p-0">
        <div ref={printRef} className="space-y-12 min-h-[1056px] relative">
          
          {/* Header */}
          <div className="flex justify-between items-start border-b-2 border-gray-100 pb-8">
             <div>
                <h1 className="text-4xl font-black tracking-tighter text-blue-900 mb-1">INVOICE</h1>
                <p className="text-sm font-bold text-gray-500 font-mono">{formData.invoice_number}</p>
             </div>
             <div className="text-right">
                <div className="font-black text-xl text-gray-900 tracking-tight">WebFarm Technology</div>
                <div className="text-sm text-gray-500 mt-1">123 Enterprise Blvd<br/>Tech City, TC 10001<br/>billing@webfarm.tech</div>
             </div>
          </div>

          {/* Metadata */}
          <div className="flex justify-between items-start">
             <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Billed To</h3>
                <div className="font-bold text-gray-900">Client Company Name</div>
                <div className="text-sm text-gray-500">Client Address Line 1<br/>Client City, CC 20002</div>
             </div>
             <div className="text-right grid grid-cols-2 gap-x-8 gap-y-2">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Issue Date</div>
                <div className="text-sm font-bold text-gray-900">{formData.issue_date || '-'}</div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Due Date</div>
                <div className="text-sm font-bold text-gray-900">{formData.due_date || '-'}</div>
             </div>
          </div>

          {/* Line Items */}
          <div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-gray-900 text-xs uppercase tracking-widest text-gray-900 font-black">
                  <th className="py-3">Description</th>
                  <th className="py-3 px-2 text-right">Qty</th>
                  <th className="py-3 px-2 text-right">Price</th>
                  <th className="py-3 px-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {lineItems.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-4 text-sm font-medium text-gray-900">{item.description || 'Untitled Item'}</td>
                    <td className="py-4 px-2 text-sm text-gray-600 text-right">{item.quantity} {item.unit}</td>
                    <td className="py-4 px-2 text-sm text-gray-600 text-right">{formData.currency} {Number(item.unit_price).toFixed(2)}</td>
                    <td className="py-4 px-2 text-sm font-bold text-gray-900 text-right">{formData.currency} {Number(item.total).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
             <div className="w-64 space-y-3">
               <div className="flex justify-between text-sm font-medium text-gray-600">
                 <span>Subtotal</span>
                 <span>{formData.currency} {subtotal.toFixed(2)}</span>
               </div>
               <div className="flex justify-between text-sm font-medium text-gray-600">
                 <span>Tax</span>
                 <span>{formData.currency} {tax.toFixed(2)}</span>
               </div>
               <div className="flex justify-between text-sm font-medium text-gray-600">
                 <span>Discount</span>
                 <span>- {formData.currency} {discount.toFixed(2)}</span>
               </div>
               <div className="flex justify-between text-lg font-black text-gray-900 border-t-2 border-gray-900 pt-2 mt-2">
                 <span>Total Due</span>
                 <span>{formData.currency} {total.toFixed(2)}</span>
               </div>
             </div>
          </div>

          {/* Footer Notes */}
          <div className="absolute bottom-0 left-0 w-full border-t border-gray-200 pt-6 text-sm text-gray-500">
             <div className="font-bold text-gray-900 mb-1">Payment Instructions</div>
             <p>Please make all payments payable to WebFarm Technology. For bank transfer, use routing #123456789 and account #987654321.</p>
             <p className="mt-4 text-xs text-gray-400 text-center">Thank you for your business!</p>
          </div>
        </div>
      </div>
      
      {/* Print CSS explicitly for A4 */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * {
            visibility: hidden;
          }
          #print-root, #print-root * {
            visibility: visible;
          }
          #print-root {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          @page { size: A4; margin: 0; }
        }
      `}} />
    </div>
  );
}
