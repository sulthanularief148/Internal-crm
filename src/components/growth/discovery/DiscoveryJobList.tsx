'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../ui/data-display/Card';
import { apiClient } from "@/lib/apiClient";

export default function DiscoveryJobList() {
  const [jobs, setJobs] = useState([]);
  
  useEffect(() => {
    apiClient.fetch('/api/growth/discovery/jobs')
      .then(res => res.json())
      .then(data => setJobs(data.data || []));
  }, []);

  return (
    <Card className="bg-gray-900/50 border-white/5">
      <CardHeader>
        <CardTitle className="text-white">Active Discovery Jobs</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 text-sm">
                <th className="p-3 font-medium">Job ID</th>
                <th className="p-3 font-medium">Source</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Records Found</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job: any) => (
                <tr key={job.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="p-3 text-white font-bold">#{job.id}</td>
                  <td className="p-3 text-gray-300">{job.sourceId}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      job.status === 'Running' ? 'bg-blue-500/20 text-blue-400' :
                      job.status === 'Completed' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="p-3 text-white">{job.totalRecordsFound}</td>
                  <td className="p-3">
                    <button className="text-blue-400 hover:text-blue-300 text-sm font-bold">View Timeline</button>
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
