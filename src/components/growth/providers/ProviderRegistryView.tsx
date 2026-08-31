'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../ui/data-display/Card';
import { apiClient } from "@/lib/apiClient";

export default function ProviderRegistryView() {
  const [providers, setProviders] = useState([]);

  useEffect(() => {
    apiClient.fetch('/api/growth/providers')
      .then(res => res.json())
      .then(data => setProviders(data.data || []));
  }, []);

  return (
    <Card className="bg-gray-900/50 border-white/5">
      <CardHeader>
        <CardTitle className="text-white">Registered Providers</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 text-sm">
                <th className="p-3">ID</th>
                <th className="p-3">Name</th>
                <th className="p-3">Version</th>
                <th className="p-3">Type</th>
              </tr>
            </thead>
            <tbody>
              {providers.map((p: any) => (
                <tr key={p.id} className="border-b border-white/5">
                  <td className="p-3 text-white font-bold">{p.id}</td>
                  <td className="p-3 text-gray-300">{p.name}</td>
                  <td className="p-3 text-gray-400">{p.version}</td>
                  <td className="p-3">
                    <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded text-xs font-bold">{p.providerType}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
