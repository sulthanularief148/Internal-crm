'use client';
import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/data-display/Card';
import { Badge } from '@/components/ui/data-display/Badge';
import { apiClient } from "@/lib/apiClient";

export function OpportunityDashboard() {
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [scores, setScores] = useState<any[]>([]);
  const [qualifying, setQualifying] = useState<number | null>(null);

  const fetchOpportunities = () => {
    Promise.all([
      apiClient.fetch('/api/growth/opportunities').then(res => res.json()),
      apiClient.fetch('/api/growth/opportunity-scores').then(res => res.json())
    ])
    .then(([opps, scrs]) => {
      setOpportunities(Array.isArray(opps) ? opps : []);
      setScores(Array.isArray(scrs) ? scrs : []);
    })
    .catch(console.error);
  };

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const handleQualify = async (opportunityId: number) => {
    setQualifying(opportunityId);
    try {
      const res = await apiClient.fetch('/api/growth/qualification/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ opportunityId })
      });
      const data = await res.json();
      if (data.success) {
        alert('Lead qualified successfully!');
        fetchOpportunities(); // refresh
      } else {
        alert('Error: ' + data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to qualify lead');
    } finally {
      setQualifying(null);
    }
  };

  const totalOpps = opportunities.length;
  const highPriority = scores.filter(s => s.priority === 'High').length;
  const avgScore = scores.length ? Math.round(scores.reduce((sum, s) => sum + s.opportunity_score, 0) / scores.length) : 0;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">Enterprise Opportunity Intelligence</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Total Opportunities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-blue-400">{totalOpps}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>High Priority Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-green-400">{highPriority}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Avg Opportunity Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-purple-400">{avgScore}/100</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Opportunities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-400">
              <thead className="text-xs text-gray-500 uppercase bg-[#1a1d24]">
                <tr>
                  <th className="px-4 py-3">Opportunity Name</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {opportunities.slice(0, 5).map(opp => {
                  const score = scores.find(s => s.opportunity_id === opp.id);
                  return (
                    <tr key={opp.id} className="border-b border-white/10">
                      <td className="px-4 py-3 font-medium text-white">{opp.name}</td>
                      <td className="px-4 py-3">{opp.stage}</td>
                      <td className="px-4 py-3">{score?.opportunity_score || 0}</td>
                      <td className="px-4 py-3">
                        <Badge variant={score?.priority === 'High' ? 'default' : 'outline'}>
                          {score?.priority || 'Low'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        {opp.stage !== 'Qualified' ? (
                          <button
                            onClick={() => handleQualify(opp.id)}
                            disabled={qualifying === opp.id}
                            className="text-xs font-bold px-3 py-1 bg-green-600 hover:bg-green-500 text-white rounded-lg transition disabled:opacity-50"
                          >
                            {qualifying === opp.id ? '...' : 'Qualify Lead'}
                          </button>
                        ) : (
                          <span className="text-xs text-gray-500">Qualified</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {opportunities.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-4">No opportunities found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
