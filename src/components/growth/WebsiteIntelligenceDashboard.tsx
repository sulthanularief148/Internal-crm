'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/data-display/Card';
import { apiClient } from "@/lib/apiClient";

export function WebsiteIntelligenceDashboard() {
  const [stats, setStats] = useState({
    totalAssessed: 0,
    averageScore: 0,
    withWebsite: 0,
    withoutWebsite: 0
  });

  useEffect(() => {
    apiClient.fetch('/api/growth/website-scores')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const avgScore = data.reduce((acc, curr) => acc + (curr.overall_score || 0), 0) / data.length;
          setStats({
            totalAssessed: data.length,
            averageScore: Math.round(avgScore),
            withWebsite: data.length, // Placeholder logic
            withoutWebsite: 0
          });
        }
      })
      .catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Total Websites Assessed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalAssessed}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Average Overall Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-400">{stats.averageScore}/100</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Companies With Website</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-400">{stats.withWebsite}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Companies Without Website</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-400">{stats.withoutWebsite}</div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Distribution Charts would go here */}
    </div>
  );
}
