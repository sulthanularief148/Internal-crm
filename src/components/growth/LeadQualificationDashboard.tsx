'use client';
import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/data-display/Card';
import { Badge } from '@/components/ui/data-display/Badge';
import { apiClient } from "@/lib/apiClient";

export function LeadQualificationDashboard() {
  const [scores, setScores] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [sending, setSending] = useState<number | null>(null);

  const fetchLeads = () => {
    Promise.all([
      apiClient.fetch('/api/growth/lead-scores').then(res => res.json()),
      apiClient.fetch('/api/growth/assignments').then(res => res.json())
    ])
    .then(([scoresData, assignData]) => {
      setScores(Array.isArray(scoresData) ? scoresData : []);
      setAssignments(Array.isArray(assignData) ? assignData : []);
    })
    .catch(console.error);
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleSendToCrm = async (companyId: number) => {
    setSending(companyId);
    try {
      const res = await apiClient.fetch('/api/growth/discovery/add-to-crm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyResearchId: companyId })
      });
      const data = await res.json();
      if (data.success) {
        alert('Lead successfully sent to CRM and Meeting Scheduled!');
        fetchLeads(); // refresh
      } else {
        alert('Error: ' + data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to send lead to CRM');
    } finally {
      setSending(null);
    }
  };

  const totalLeads = scores.length;
  // Using total_score >= 80 as a realistic proxy for Sales Qualified Lead (SQL)
  const sqls = scores.filter(s => s.total_score >= 80).length;
  const urgent = scores.filter(s => s.urgency === 'Immediate' || s.urgency === 'Today').length;
  const avgScore = scores.length ? Math.round(scores.reduce((sum, s) => sum + s.total_score, 0) / scores.length) : 0;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">Enterprise Lead Qualification</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Total Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-blue-400">{totalLeads}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Sales Qualified (SQL)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-green-400">{sqls}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Urgent Followups</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-red-400">{urgent}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Avg Qualification Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-purple-400">{avgScore}/100</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Qualification Assessments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-400">
              <thead className="text-xs text-gray-500 uppercase bg-[#1a1d24]">
                <tr>
                  <th className="px-4 py-3">Company ID</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Temperature</th>
                  <th className="px-4 py-3">Urgency</th>
                  <th className="px-4 py-3">Recommended Owner</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {scores.slice(0, 10).map(score => {
                  const assignment = assignments.find(a => a.company_id === score.company_id);
                  return (
                    <tr key={score.id} className="border-b border-white/10">
                      <td className="px-4 py-3 font-medium text-white">{score.company_id}</td>
                      <td className="px-4 py-3 font-bold text-blue-400">{score.total_score}</td>
                      <td className="px-4 py-3">
                        <Badge variant={score.temperature === 'Very Hot' ? 'default' : 'outline'}>
                          {score.temperature}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-red-400">{score.urgency}</td>
                      <td className="px-4 py-3">{assignment?.recommended_role || 'Unassigned'}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleSendToCrm(score.company_id)}
                          disabled={sending === score.company_id}
                          className="text-xs font-bold px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition disabled:opacity-50"
                        >
                          {sending === score.company_id ? '...' : 'Send to CRM'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {scores.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-4">No qualified leads found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
