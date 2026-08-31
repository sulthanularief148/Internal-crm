'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../ui/data-display/Card';
import { apiClient } from "@/lib/apiClient";

export default function ProviderHealthView() {
  const [healthData, setHealthData] = useState([]);

  useEffect(() => {
    apiClient.fetch('/api/growth/provider-health')
      .then(res => res.json())
      .then(data => setHealthData(data.data || []));
  }, []);

  return (
    <Card className="bg-gray-900/50 border-white/5">
      <CardHeader>
        <CardTitle className="text-white">Provider Health Status</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {healthData.map((h: any, idx: number) => (
            <div key={idx} className="flex justify-between items-center p-4 bg-white/5 rounded-lg border border-white/5">
              <div>
                <h4 className="text-white font-bold">{h.providerId}</h4>
                <p className="text-sm text-gray-400">Response: {h.averageResponseTimeMs}ms • Success: {h.successRate}%</p>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-bold ${
                h.status === 'Healthy' ? 'bg-green-500/20 text-green-400' :
                h.status === 'Offline' ? 'bg-red-500/20 text-red-400' :
                'bg-yellow-500/20 text-yellow-400'
              }`}>
                {h.status}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
