"use client";

import React from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';

import { SecurityEvent } from '../../types/crm';

interface CrmSecurityConsoleProps {
  currentUser: { username: string; role: string; name: string } | null;
  securityBlockedCount: number;
  securityEvents: SecurityEvent[];
  token: string;
}

export default function CrmSecurityConsole({
  currentUser,
  securityBlockedCount,
  securityEvents,
  token
}: CrmSecurityConsoleProps) {
  return (
    <div className="lg:col-span-12 space-y-6 animate-fade-in text-left">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Real-time firewall metrics card */}
        <div className="glass-panel p-6 rounded-3xl border border-[var(--border)] bg-[var(--card)]/90 space-y-4 md:col-span-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            <h3 className="font-display font-black text-base text-[var(--color-text-primary)]">Defensive Diagnostics</h3>
          </div>
          
          <div className="space-y-4 text-xs font-semibold">
            <div className="p-3 bg-[var(--input)]/45 rounded-xl border border-[var(--border)] space-y-1">
              <span className="text-[9px] font-mono text-[var(--color-text-secondary)] uppercase block">DevTools Protection Status</span>
              <span className="text-xs font-black text-emerald-500 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Shield Active (Anti-Inspect)</span>
              </span>
            </div>

            <div className="p-3 bg-[var(--input)]/45 rounded-xl border border-[var(--border)] space-y-1">
              <span className="text-[9px] font-mono text-[var(--color-text-secondary)] uppercase block">Blocked Inspection Events</span>
              <span className="text-base font-black text-red-500 block">
                {securityBlockedCount} attempts blocked
              </span>
            </div>

            <div className="p-3 bg-[var(--input)]/45 rounded-xl border border-[var(--border)] space-y-1">
              <span className="text-[9px] font-mono text-[var(--color-text-secondary)] uppercase block">Transport Security</span>
              <span className="text-xs font-black text-[var(--color-text-primary)] block">
                HTTPS / SSL TLS 1.3 Active
              </span>
            </div>

            <div className="p-3 bg-[var(--input)]/45 rounded-xl border border-[var(--border)] space-y-1">
              <span className="text-[9px] font-mono text-[var(--color-text-secondary)] uppercase block">SMTP Encryption Token</span>
              <span className="text-[10px] font-mono font-bold text-[#8b5cf6] block truncate">
                {token ? `${token.substring(0, 10)}••••••••••••` : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Live security events log list */}
        <div className="glass-panel p-6 rounded-3xl border border-[var(--border)] bg-[var(--card)]/90 space-y-4 md:col-span-2">
          <div className="flex justify-between items-center pb-2 border-b border-[var(--border)]/45">
            <h3 className="font-display font-black text-base text-[var(--color-text-primary)]">Real-Time Threat logs</h3>
            <span className="text-[8px] font-mono font-bold text-red-500 uppercase px-2 py-0.5 rounded border border-red-500/20 bg-red-500/5">
              Monitored
            </span>
          </div>
          
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {securityEvents.length > 0 ? (
              securityEvents.map((evt, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-red-950/20 bg-red-950/10 flex items-center justify-between text-left gap-4">
                  <div className="space-y-0.5">
                    <span className="text-[8px] font-mono font-bold text-red-400 block">{new Date(evt.timestamp).toLocaleTimeString()}</span>
                    <span className="text-xs font-bold text-[var(--color-text-primary)] block">{evt.type}</span>
                    <span className="text-[10px] text-[var(--color-text-secondary)] block font-semibold">{evt.details}</span>
                  </div>
                  <span className="text-[9px] font-mono font-black text-red-400 uppercase tracking-wider px-2 py-0.5 rounded border border-red-500/20 bg-red-500/10 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-red-400" />
                    <span>Blocked</span>
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-16 text-xs text-[var(--color-text-secondary)] font-mono font-bold border border-dashed border-[var(--border)] rounded-2xl">
                // No security incidents recorded in this session.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
