'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../ui/data-display/Card';
import { apiClient } from "@/lib/apiClient";

export default function ProviderConfigurationView() {
  const [configs, setConfigs] = useState([]);

  useEffect(() => {
    apiClient.fetch('/api/growth/provider-configuration')
      .then(res => res.json())
      .then(data => setConfigs(data.data || []));
  }, []);

  return (
    <Card className="bg-gray-900/50 border-white/5">
      <CardHeader>
        <CardTitle className="text-white">Provider Configurations</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {configs.map((c: any, idx: number) => (
            <div key={idx} className="p-4 bg-white/5 rounded-lg border border-white/5">
              <h4 className="text-white font-bold mb-2">{c.providerId}</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <div className="flex justify-between"><span>Environment:</span> <span className="text-white">{c.environment}</span></div>
                <div className="flex justify-between"><span>Timeout (ms):</span> <span className="text-white">{c.timeoutMs}</span></div>
                <div className="flex justify-between"><span>Rate Limit/min:</span> <span className="text-white">{c.rateLimitPerMinute}</span></div>
                <div className="flex justify-between"><span>Retries:</span> <span className="text-white">{c.retryCount}</span></div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
