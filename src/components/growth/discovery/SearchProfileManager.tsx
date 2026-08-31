'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../ui/data-display/Card';
import { apiClient } from "@/lib/apiClient";

export default function SearchProfileManager() {
  const [profiles, setProfiles] = useState([]);

  useEffect(() => {
    apiClient.fetch('/api/growth/discovery/profiles')
      .then(res => res.json())
      .then(data => setProfiles(data.data || []));
  }, []);

  return (
    <Card className="bg-gray-900/50 border-white/5">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-white">Search Profiles</CardTitle>
        <button className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded font-bold text-sm transition">Create Profile</button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {profiles.map((profile: any) => (
            <div key={profile.id} className="flex justify-between items-center p-4 bg-white/5 rounded-lg border border-white/5">
              <div>
                <h4 className="text-white font-bold">{profile.name}</h4>
                <p className="text-sm text-gray-400">
                  {profile.industry || 'Any Industry'} • {profile.country || 'Any Country'} • Limit: {profile.dailyLimit}/day
                </p>
              </div>
              <div className="flex gap-2">
                <span className={`px-2 py-1 rounded text-xs font-bold ${profile.priority === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-gray-500/20 text-gray-400'}`}>
                  {profile.priority}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
