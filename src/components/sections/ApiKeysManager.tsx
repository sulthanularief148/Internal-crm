"use client";

import React, { useState } from 'react';
import { Key, Plus, Trash2, Copy, Check, Loader2 } from 'lucide-react';

export default function ApiKeysManager() {
  const [keys, setKeys] = useState([
    { id: 1, name: 'Production App', prefix: 'pk_live_1234', lastUsed: '2 hours ago', created: '2023-10-01' },
    { id: 2, name: 'Development Testing', prefix: 'pk_test_5678', lastUsed: 'Just now', created: '2023-11-15' }
  ]);
  const [newKeyName, setNewKeyName] = useState('');
  const [generating, setGenerating] = useState(false);
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);


  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setTimeout(() => {
      const fullKey = `pk_live_${Math.random().toString(36).substring(2, 15)}`;
      const prefix = fullKey.substring(0, 12);
      setKeys([...keys, { id: Date.now(), name: newKeyName, prefix, lastUsed: 'Never', created: new Date().toISOString().split('T')[0] }]);
      setCreatedKey(fullKey);
      setNewKeyName('');
      setGenerating(false);
    }, 1000);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const deleteKey = (id: number) => {
    setKeys(keys.filter(k => k.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Key className="w-5 h-5 text-blue-400" />
          API Keys
        </h2>
        <p className="text-xs text-[var(--color-text-secondary)] mt-1">Manage API keys to authenticate requests to the platform API.</p>
      </div>

      {createdKey && (
        <div className="p-4 rounded-xl border border-green-500/30 bg-green-900/20 space-y-3 animate-slide-up">
          <h3 className="text-sm font-bold text-green-400">New API Key Generated!</h3>
          <p className="text-xs text-gray-300">Please copy this key now. For security reasons, you will not be able to see it again.</p>
          <div className="flex bg-black/50 border border-green-500/20 rounded-lg p-2 items-center justify-between">
            <code className="text-xs text-green-300 font-mono ml-2">{createdKey}</code>
            <button onClick={() => copyToClipboard(createdKey)} className="text-gray-400 hover:text-white p-2 bg-white/5 rounded-md transition">
              {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <button onClick={() => setCreatedKey(null)} className="text-xs text-green-400 hover:underline">I have copied my key</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-panel p-6 rounded-2xl border border-[var(--border)] bg-[var(--card)]/50">
            <h3 className="text-sm font-bold text-white mb-4">Active Keys</h3>
            
            <div className="space-y-3">
              {keys.map(k => (
                <div key={k.id} className="flex items-center justify-between p-4 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                  <div>
                    <div className="text-sm font-bold text-white mb-1">{k.name}</div>
                    <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
                      <span>{k.prefix}•••••••••••</span>
                    </div>
                    <div className="text-[10px] text-gray-500 mt-2">
                      Created on {k.created} • Last used: {k.lastUsed}
                    </div>
                  </div>
                  <button onClick={() => deleteKey(k.id)} className="text-gray-500 hover:text-red-400 transition p-2 bg-white/5 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {keys.length === 0 && (
                <div className="text-center py-6 text-sm text-gray-500">No active API keys found.</div>
              )}
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-[var(--border)] bg-[var(--card)]/50 h-fit">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-green-400" />
            Generate New Key
          </h3>
          
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase">Key Name</label>
              <input
                type="text"
                required
                value={newKeyName}
                onChange={e => setNewKeyName(e.target.value)}
                placeholder="e.g. Zapier Integration"
                className="w-full px-4 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-white focus:border-blue-500 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={generating || !newKeyName}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Create Key</span>}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
