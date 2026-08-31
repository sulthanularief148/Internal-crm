"use client";

import React, { useState } from 'react';
import ExpenseList from './ExpenseList';
import ExpenseBuilder from './ExpenseBuilder';
import VendorManager from './VendorManager';

export default function ExpenseManager() {
  const [view, setView] = useState<'list' | 'builder' | 'vendors'>('list');

  return (
    <div className="w-full h-full relative">
      {view === 'list' && (
        <ExpenseList 
          onNewExpense={() => setView('builder')} 
          onManageVendors={() => setView('vendors')} 
        />
      )}
      {view === 'builder' && (
        <ExpenseBuilder 
          onBack={() => setView('list')} 
        />
      )}
      {view === 'vendors' && (
        <VendorManager 
          onBack={() => setView('list')} 
        />
      )}
    </div>
  );
}
