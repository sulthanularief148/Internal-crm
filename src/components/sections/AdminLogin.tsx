"use client";

import React, { useState } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

interface AdminLoginProps {
  onSuccess: (token: string) => void;
}

/**
 * Internal sign-in. There is no registration: the single operator account is
 * configured through ADMIN_EMAIL / ADMIN_PASSWORD(_HASH) in the environment.
 */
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
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (data.success) {
        localStorage.setItem('crm_current_user', JSON.stringify({
          email: data.user.email,
          role: data.user.role,
          name: data.user.name,
          loginTime: new Date().toISOString()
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
    <div className="min-h-screen w-full bg-transparent flex items-center justify-center p-4 sm:p-8 font-sans relative z-10">
      <div className="w-full max-w-md bg-white/5 backdrop-blur-3xl rounded-[32px] shadow-[0_0_80px_rgba(0,0,0,0.5)] overflow-hidden relative border border-white/10">

        {/* Background ambient glows */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#6d28d9] rounded-full mix-blend-screen filter blur-[150px] opacity-30 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#4f46e5] rounded-full mix-blend-screen filter blur-[150px] opacity-20 pointer-events-none" />

        <div className="p-8 sm:p-12 z-10 relative">
          <div className="flex items-center gap-3 mb-8">
            <img src="/icon.png" alt="WebFarm" className="h-10" />
          </div>

          <div className="mb-10">
            <h2 className="text-3xl font-bold text-white mb-3">WebFarm Technovate Admin</h2>
            <p className="text-[#a78bfa] text-sm leading-relaxed flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              Internal access only.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-6">
              <div className="relative">
                <label htmlFor="email" className="absolute left-0 -top-2.5 text-[10px] uppercase font-bold text-[#8b5cf6]">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border-b border-white/20 pb-3 pt-2 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#8b5cf6] transition"
                  placeholder="Enter your email"
                />
              </div>

              <div className="relative pt-4">
                <label htmlFor="password" className="absolute left-0 top-0 text-[10px] uppercase font-bold text-[#8b5cf6]">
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
                  className="w-full bg-transparent border-b border-white/20 pb-3 pt-2 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#8b5cf6] transition"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-bold text-red-400 text-center">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-[#8b5cf6] to-[#6d28d9] text-white font-bold text-sm shadow-lg shadow-[#8b5cf6]/30 hover:opacity-95 transition disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
