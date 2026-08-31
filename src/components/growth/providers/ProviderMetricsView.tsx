'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../ui/data-display/Card';
import { apiClient } from "@/lib/apiClient";

export default function ProviderMetricsView() {
  const [metrics, setMetrics] = useState([]);

  useEffect(() => {
    apiClient.fetch('/api/growth/provider-metrics')
      .then(res => res.json())
      .then(data => setMetrics(data.data || []));
  }, []);

  return (
    <Card className="bg-gray-900/50 border-white/5">
      <CardHeader>
        <CardTitle className="text-white">Provider Execution Metrics</CardTitle>
      </CardHeader>
      <CardContent>
         <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 text-sm">
                <th className="p-3">Provider</th>
                <th className="p-3">Requests Made</th>
                <th className="p-3">Successful</th>
                <th className="p-3">Failed</th>
              </tr>
            </thead>
            <tbody>
              {metrics.map((m: any, idx: number) => (
                <tr key={idx} className="border-b border-white/5">
                  <td className="p-3 text-white font-bold">{m.providerId}</td>
                  <td className="p-3 text-gray-300">{m.requestsMade}</td>
                  <td className="p-3 text-green-400">{m.successfulRequests}</td>
                  <td className="p-3 text-red-400">{m.failedRequests}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
