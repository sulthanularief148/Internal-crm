'use client';

import React from 'react';
import { WebsiteIntelligenceDashboard } from '@/components/growth/WebsiteIntelligenceDashboard';

export default function WebsiteIntelligencePage() {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Website Intelligence</h1>
        <p className="text-gray-400">Rule-based assessment and analytics of company websites.</p>
      </div>
      
      <WebsiteIntelligenceDashboard />
    </div>
  );
}
