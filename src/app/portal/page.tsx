"use client";

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function CustomerPortal() {
  const [loading, setLoading] = useState(true);
  const [org, setOrg] = useState<any>(null);

  useEffect(() => {
    // In a real application, we would use Next.js Middleware to map the host header
    // to a tenant and pass the tenant info directly to the page. 
    // For demo purposes, we will try to fetch by a mock domain or orgId if present in query.
    const searchParams = new URLSearchParams(window.location.search);
    const orgId = searchParams.get('orgId') || '1'; // default mock

    fetch(`/api/tenant/settings?orgId=${orgId}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.organization) {
          setOrg(data.organization);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05070a] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (!org) {
    return (
      <div className="min-h-screen bg-[#05070a] flex items-center justify-center text-white">
        Tenant Not Found
      </div>
    );
  }

  const primaryColor = org.primary_color || '#0ea5e9';

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#05070a' }}>
      
      {/* Branded Header */}
      <header className="h-16 flex items-center px-6 border-b border-white/5" style={{ backgroundColor: primaryColor }}>
        {org.logo_url ? (
          <img src={org.logo_url} alt={org.name} className="h-8 object-contain" />
        ) : (
          <h1 className="text-xl font-bold text-white">{org.name}</h1>
        )}
      </header>

      {/* Portal Content */}
      <main className="p-8 max-w-5xl mx-auto">
        <div className="glass-panel p-8 rounded-3xl border border-white/10 bg-white/5">
          <h2 className="text-2xl font-bold text-white mb-2">Welcome to {org.name} Client Portal</h2>
          <p className="text-gray-400 text-sm mb-8">
            Please log in with the email address we sent your proposal to, to securely access your documents, audit reports, and contracts.
          </p>

          <form className="max-w-md space-y-4" onSubmit={e => e.preventDefault()}>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase">Your Email</label>
              <input
                type="email"
                placeholder="client@company.com"
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/10 text-white focus:outline-none"
                style={{ borderColor: `var(--focus-border, ${primaryColor})` }}
                onFocus={(e) => (e.target.style.borderColor = primaryColor)}
                onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.1)')}
              />
            </div>
            
            <button 
              type="submit"
              className="w-full py-3 rounded-xl text-white font-bold transition hover:opacity-90 shadow-lg"
              style={{ backgroundColor: primaryColor }}
            >
              Send Magic Link
            </button>
          </form>
        </div>
      </main>
      
    </div>
  );
}
