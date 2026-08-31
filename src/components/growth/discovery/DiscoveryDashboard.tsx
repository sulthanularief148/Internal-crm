'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../ui/data-display/Card';

export default function DiscoveryDashboard() {
  return (
    <div className="space-y-6">
      {/* CEO Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-indigo-900/50 to-blue-900/50 border-white/10 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-gray-300 text-sm font-medium">Today's Searches</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-black text-white">450</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900/50 border-white/5 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-gray-400 text-sm font-medium">Companies Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-black text-white">2,845</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/50 border-white/5 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-gray-400 text-sm font-medium">Qualified Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-black text-white">1,402</p>
            <p className="text-xs text-green-400 mt-1 font-bold">+12% vs last week</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/50 border-white/5 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-gray-400 text-sm font-medium">Duplicate Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-black text-yellow-500">14%</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-gray-900/50 border-white/5">
          <CardHeader>
            <CardTitle className="text-white">Pipeline Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
               <div className="flex justify-between text-sm">
                 <span className="text-gray-400">Total Validated</span>
                 <span className="text-white font-bold">100%</span>
               </div>
               <div className="flex justify-between text-sm">
                 <span className="text-gray-400">Import Errors</span>
                 <span className="text-red-400 font-bold">0.5%</span>
               </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
