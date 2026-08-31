"use client";

import React, { useState } from 'react';
import InvoiceList from './InvoiceList';
import InvoiceBuilder from './InvoiceBuilder';

export default function InvoiceManager() {
  const [view, setView] = useState<'list' | 'builder'>('list');
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  const handleCreateNew = () => {
    setSelectedInvoice(null);
    setView('builder');
  };

  const handleEdit = (invoice: any) => {
    setSelectedInvoice(invoice);
    setView('builder');
  };

  const handleBackToList = () => {
    setView('list');
    setSelectedInvoice(null);
  };

  if (view === 'builder') {
    return <InvoiceBuilder invoice={selectedInvoice} onBack={handleBackToList} />;
  }

  return (
    <InvoiceList onCreateNew={handleCreateNew} onEdit={handleEdit} />
  );
}
