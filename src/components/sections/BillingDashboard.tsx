"use client";

import React, { useState, useEffect } from 'react';
import { CreditCard, CheckCircle2, Zap, Shield, Loader2 } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export default function BillingDashboard() {
  const [currentPlan, setCurrentPlan] = useState('Trial');
  const [loading, setLoading] = useState(false);
  const [orgId, setOrgId] = useState(null);

  useEffect(() => {
    const userStr = localStorage.getItem('crm_current_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      setOrgId(user.organization_id);
      // Mock fetching current plan
      // setCurrentPlan(user.plan || 'Trial');
    }
  }, []);

  const handleUpgrade = async (plan: string) => {
    if (!orgId) return;
    setLoading(true);
    try {
      const res = await apiClient.fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, organization_id: orgId })
      });
      const data = await res.json();
      if (data.success) {
        // Redirect to Stripe checkout (mocked)
        window.location.href = data.url;
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-400" />
            Billing & Subscription
          </h2>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1">Manage your plan, limits, and payment methods.</p>
        </div>
        <div className="bg-blue-900/30 border border-blue-500/30 px-4 py-2 rounded-xl">
          <span className="text-[10px] text-blue-300 font-bold uppercase tracking-wider">Current Plan</span>
          <div className="text-white font-bold">{currentPlan}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Starter Plan */}
        <div className="glass-panel p-6 rounded-2xl border border-[var(--border)] bg-[var(--card)]/50 relative overflow-hidden">
          {currentPlan === 'Starter' && <div className="absolute top-0 left-0 w-full h-1 bg-blue-500" />}
          <h3 className="text-lg font-bold text-white mb-2">Starter</h3>
          <div className="text-2xl font-black text-white mb-4">$49<span className="text-sm font-normal text-[var(--color-text-secondary)]">/mo</span></div>
          <ul className="space-y-3 mb-6 text-sm text-[var(--color-text-secondary)]">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> Up to 1,000 Leads/mo</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> 3 Team Members</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-400" /> Basic Email Support</li>
          </ul>
          <button 
            onClick={() => handleUpgrade('Starter')}
            disabled={loading || currentPlan === 'Starter'}
            className="w-full py-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-white font-bold text-xs hover:bg-blue-600 hover:border-blue-500 transition disabled:opacity-50"
          >
            {currentPlan === 'Starter' ? 'Current Plan' : 'Upgrade to Starter'}
          </button>
        </div>

        {/* Pro Plan */}
        <div className="glass-panel p-6 rounded-2xl border border-purple-500/50 bg-purple-900/10 relative overflow-hidden transform md:-translate-y-2">
          <div className="absolute top-0 left-0 w-full h-1 bg-purple-500" />
          <div className="absolute top-4 right-4 bg-purple-500 text-white text-[9px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">Most Popular</div>
          <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2"><Zap className="w-4 h-4 text-purple-400" /> Pro</h3>
          <div className="text-2xl font-black text-white mb-4">$149<span className="text-sm font-normal text-[var(--color-text-secondary)]">/mo</span></div>
          <ul className="space-y-3 mb-6 text-sm text-[var(--color-text-secondary)]">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-400" /> Up to 10,000 Leads/mo</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-400" /> Unlimited Team Members</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-400" /> Priority Support 24/7</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-400" /> Custom Domain (White-label)</li>
          </ul>
          <button 
            onClick={() => handleUpgrade('Pro')}
            disabled={loading || currentPlan === 'Pro'}
            className="w-full py-2.5 rounded-xl bg-purple-600 text-white font-bold text-xs hover:bg-purple-700 transition disabled:opacity-50 shadow-lg shadow-purple-500/20"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : currentPlan === 'Pro' ? 'Current Plan' : 'Upgrade to Pro'}
          </button>
        </div>

        {/* Enterprise Plan */}
        <div className="glass-panel p-6 rounded-2xl border border-[var(--border)] bg-[var(--card)]/50 relative overflow-hidden">
          {currentPlan === 'Enterprise' && <div className="absolute top-0 left-0 w-full h-1 bg-blue-500" />}
          <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2"><Shield className="w-4 h-4 text-gray-400" /> Enterprise</h3>
          <div className="text-2xl font-black text-white mb-4">Custom<span className="text-sm font-normal text-[var(--color-text-secondary)]"></span></div>
          <ul className="space-y-3 mb-6 text-sm text-[var(--color-text-secondary)]">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-gray-400" /> Unlimited Leads</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-gray-400" /> Dedicated Account Manager</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-gray-400" /> SLA & Custom Contracts</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-gray-400" /> SSO & Advanced Security</li>
          </ul>
          <button 
            disabled={loading || currentPlan === 'Enterprise'}
            className="w-full py-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-white font-bold text-xs hover:bg-blue-600 hover:border-blue-500 transition disabled:opacity-50"
          >
            Contact Sales
          </button>
        </div>

      </div>
    </div>
  );
}
