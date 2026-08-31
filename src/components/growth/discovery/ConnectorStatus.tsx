'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../ui/data-display/Card';
import { apiClient } from "@/lib/apiClient";

export default function ConnectorStatus() {
  const [connectors, setConnectors] = useState([]);

  useEffect(() => {
    apiClient.fetch('/api/growth/discovery/connectors')
      .then(res => res.json())
      .then(data => setConnectors(data.data || []));
  }, []);

  return (
    <Card className="bg-gray-900/50 border-white/5">
      <CardHeader>
        <CardTitle className="text-white">Connector Health & Matrix</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {connectors.map((connector: any, idx: number) => (
            <div key={idx} className="bg-white/5 border border-white/10 rounded-xl p-5 hover:bg-white/10 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="text-lg font-bold text-white">{connector.name}</h4>
                  <span className="text-xs text-gray-400">{connector.type} v{connector.version}</span>
                </div>
                <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded text-xs font-bold">
                  {connector.healthStatus}
                </span>
              </div>
              <div className="space-y-2 mt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Search Capable</span>
                  {connector.capabilities?.supportsSearch ? <span className="text-green-400">✔</span> : <span className="text-red-400">✘</span>}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Company Data</span>
                  {connector.capabilities?.supportsCompany ? <span className="text-green-400">✔</span> : <span className="text-red-400">✘</span>}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Contact Data</span>
                  {connector.capabilities?.supportsContact ? <span className="text-green-400">✔</span> : <span className="text-red-400">✘</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
