"use client";

import React, { useState } from 'react';
import { Loader2, ArrowRight } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

interface AdminLoginProps {
  onSuccess: (token: string) => void;
}

export default function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await apiClient.fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (data.success) {
        localStorage.setItem('crm_current_user', JSON.stringify({
          email: data.user.email,
          role: data.user.role,
          name: data.user.name,
          loginTime: new Date().toISOString(),
        }));
        localStorage.setItem('crm_token', data.token);
        onSuccess(data.token);
      } else {
        setErrorMsg(data.error || 'Authentication failed.');
      }
    } catch {
      setErrorMsg('Could not reach the authentication service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative">
      {/* Ambient glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-violet-500/[0.07] blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] rounded-full bg-blue-500/[0.05] blur-[100px]" />
      </div>

      <div className="w-full max-w-[380px] relative">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <img src="/icon.png" alt="WebFarm" className="h-6 rounded-md brightness-200" />
          </div>
          <div>
            <div className="text-sm font-semibold text-white tracking-tight">WebFarm Technovate</div>
            <div className="text-[11px] text-zinc-500">Admin Console</div>
          </div>
        </div>

        {/* Card */}
        <div className="card p-6 sm:p-7">
          <div className="mb-6">
            <h2 className="text-[22px] font-semibold text-white tracking-tight mb-1">Welcome back</h2>
            <p className="text-[13px] text-zinc-500">Sign in to your admin dashboard</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="text-[11px] font-medium text-zinc-400 uppercase tracking-widest block mb-2">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-premium"
                placeholder="admin@webfarmtech.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="text-[11px] font-medium text-zinc-400 uppercase tracking-widest block mb-2">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-premium"
                placeholder="Enter your password"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-red-500/8 border border-red-500/15">
                <p role="alert" className="text-[13px] text-red-400 text-center">{errorMsg}</p>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full !py-2.5 mt-2 flex items-center justify-center gap-2">
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>Sign In <ArrowRight className="w-3.5 h-3.5" /></>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-[11px] text-zinc-600 mt-5">
          Protected area &middot; Authorized personnel only
        </p>
      </div>
    </div>
  );
}
