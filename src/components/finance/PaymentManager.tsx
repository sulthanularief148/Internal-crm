"use client";

import React, { useState } from 'react';
import PaymentList from './PaymentList';
import PaymentBuilder from './PaymentBuilder';
import ReceiptPreviewPDF from './ReceiptPreviewPDF';

export default function PaymentManager() {
  const [view, setView] = useState<'list' | 'builder' | 'receipt'>('list');
  const [selectedPayment, setSelectedPayment] = useState<any>(null);

  const handleCreateNew = () => {
    setSelectedPayment(null);
    setView('builder');
  };

  const handleViewDetails = (payment: any) => {
    setSelectedPayment(payment);
    setView('receipt');
  };

  const handleBackToList = () => {
    setView('list');
    setSelectedPayment(null);
  };

  if (view === 'builder') {
    return <PaymentBuilder payment={selectedPayment} onBack={handleBackToList} />;
  }

  return (
    <>
      <PaymentList onCreateNew={handleCreateNew} onViewDetails={handleViewDetails} />
      {view === 'receipt' && (
        <ReceiptPreviewPDF payment={selectedPayment} onClose={handleBackToList} />
      )}
    </>
  );
}
