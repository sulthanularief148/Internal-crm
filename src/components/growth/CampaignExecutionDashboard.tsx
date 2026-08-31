'use client';
import { useState } from 'react';
import { Play, Pause, Loader2, Send, MessageCircle, AlertCircle } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export function CampaignExecutionDashboard() {
  const [isExecuting, setIsExecuting] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState('');

  const executeCampaign = async () => {
    setIsExecuting(true);
    setError('');
    setResults(null);
    try {
      const res = await apiClient.fetch('/api/growth/outreach/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaignId: 1 }) // Hardcoded for demo
      });
      const data = await res.json();
      if (data.success) {
        setResults(data);
      } else {
        setError(data.error || 'Execution failed');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="space-y-8 text-left">
      <div className="mb-2">
        <h1 className="text-3xl font-black text-white">Outreach Automation</h1>
        <p className="text-sm text-gray-400 font-mono mt-1">Multi-Channel Dispatch Engine (Email & WhatsApp)</p>
      </div>

      <div className="glass-panel p-6 rounded-2xl border border-[var(--border)]">
        <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
          <Play className="w-5 h-5 text-blue-500" /> Active Campaign Controller
        </h2>
        
        <div className="flex gap-4 mb-6">
          <button 
            onClick={executeCampaign}
            disabled={isExecuting}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-white transition flex items-center gap-2"
          >
            {isExecuting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {isExecuting ? 'Dispatching Sequence...' : 'Execute Sequence (Campaign #1)'}
          </button>
          
          <button className="px-6 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl font-bold text-gray-300 transition flex items-center gap-2">
            <Pause className="w-4 h-4" /> Pause All
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-900/20 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}

        {results && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-widest font-mono">Execution Log</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-white/5 rounded-xl border border-white/10 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Send className="w-5 h-5 text-emerald-400" />
                  <span className="text-white font-semibold">Total Dispatched</span>
                </div>
                <span className="text-2xl font-black text-emerald-400">{results.dispatched}</span>
              </div>
              <div className="p-4 bg-white/5 rounded-xl border border-white/10 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-rose-400" />
                  <span className="text-white font-semibold">Errors Encountered</span>
                </div>
                <span className="text-2xl font-black text-rose-400">{results.errors?.length || 0}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
