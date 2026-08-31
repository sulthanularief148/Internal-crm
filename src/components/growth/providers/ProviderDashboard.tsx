'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../ui/data-display/Card';

export default function ProviderDashboard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="bg-gray-900/50 border-white/5">
        <CardHeader>
          <CardTitle className="text-gray-400 text-sm font-medium">Active Providers</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-black text-white">8</p>
        </CardContent>
      </Card>

      <Card className="bg-gray-900/50 border-white/5">
        <CardHeader>
          <CardTitle className="text-gray-400 text-sm font-medium">Global Success Rate</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-black text-green-400">99.8%</p>
        </CardContent>
      </Card>

      <Card className="bg-gray-900/50 border-white/5">
        <CardHeader>
          <CardTitle className="text-gray-400 text-sm font-medium">Total Syncs Today</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-black text-white">12,450</p>
        </CardContent>
      </Card>
    </div>
  );
}
