"use client";

import React, { useState } from 'react';
import { Lock, Mail, Key, Building, User, Phone, Globe, Users, Briefcase, Loader2, ArrowRight, ArrowLeft, Settings } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";
import { useGoogleLogin } from '@react-oauth/google';

interface AdminLoginProps {
  onSuccess: (token: string) => void;
  initialMode?: 'login' | 'register';
}

export default function AdminLogin({ onSuccess, initialMode = 'login' }: AdminLoginProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  
  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Register Wizard State
  const [wizardStep, setWizardStep] = useState(1);
  const [orgName, setOrgName] = useState('');
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [size, setSize] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  
  // API Keys (Step 4)
  const [openAiKey, setOpenAiKey] = useState('');
  const [googleMapsKey, setGoogleMapsKey] = useState('');
  const [justDialKey, setJustDialKey] = useState('');
  
  const [createdTenantId, setCreatedTenantId] = useState<number | null>(null);
  const [createdUser, setCreatedUser] = useState<any>(null);
  const [createdToken, setCreatedToken] = useState<string>('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loginWithGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await apiClient.fetch('/api/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ access_token: tokenResponse.access_token })
        });
        const data = await res.json();
        if (data.success) {
          localStorage.setItem('crm_current_user', JSON.stringify({
            ...data.user,
            loginTime: new Date().toISOString()
          }));
          localStorage.setItem('crm_token', data.token);
          onSuccess(data.token);
        } else {
          setErrorMsg(data.error || 'Google login failed.');
        }
      } catch (err) {
        setErrorMsg('Google login engine failure.');
      } finally {
        setLoading(false);
      }
    },
    onError: () => {
      setErrorMsg('Google login failed.');
    }
  });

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
          id: data.user.id,
          email: data.user.email,
          role: data.user.role,
          name: data.user.name,
          organization_id: data.user.organization_id,
          loginTime: new Date().toISOString()
        }));
        localStorage.setItem('crm_token', data.token);
        onSuccess(data.token);
      } else {
        setErrorMsg(data.error || 'Authentication failed.');
      }
    } catch (err) {
      setErrorMsg('Authentication engine failure.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // API Keys Submission Step
    if (wizardStep === 4) {
      setLoading(true);
      // Persist the session before saving integrations: /api/settings/integrations
      // now derives the tenant from the bearer token, so apiClient needs the token
      // in place before the call rather than after it.
      localStorage.setItem('crm_current_user', JSON.stringify(createdUser));
      localStorage.setItem('crm_token', createdToken);
      try {
        await apiClient.fetch('/api/settings/integrations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            keys: { 'OpenAI': openAiKey, 'Google Maps': googleMapsKey, 'JustDial': justDialKey }
          })
        });
      } catch (err) {
        console.error("Failed to save integrations", err);
      }
      setLoading(false);
      setSuccessMsg('Setup complete! Logging you in...');
      setTimeout(() => {
        onSuccess(createdToken);
      }, 1500);
      return;
    }

    if (wizardStep < 3) {
      setWizardStep(wizardStep + 1);
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await apiClient.fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orgName, name, email, password })
      });
      const data = await res.json();

      if (data.success) {
        setSuccessMsg('Organization created successfully! Redirecting to setup...');
        setCreatedTenantId(data.user.organization_id);
        setCreatedUser({
            id: data.user.id,
            email: data.user.email,
            role: data.user.role,
            name: data.user.name,
            organization_id: data.user.organization_id,
            loginTime: new Date().toISOString()
        });
        setCreatedToken(data.token);
        setTimeout(() => {
          setSuccessMsg('');
          setWizardStep(4);
        }, 1500);
      } else {
        setErrorMsg(data.error || 'Registration failed.');
      }
    } catch (err) {
      setErrorMsg('Registration engine failure.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <div className="min-h-screen w-full bg-transparent flex items-center justify-center p-4 sm:p-8 font-sans relative z-10">
      <div className="w-full max-w-6xl bg-white/5 backdrop-blur-3xl rounded-[40px] shadow-[0_0_80px_rgba(0,0,0,0.5)] flex flex-col lg:flex-row overflow-hidden relative border border-white/10">
        
        {/* Background ambient glows */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#6d28d9] rounded-full mix-blend-screen filter blur-[150px] opacity-30 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#4f46e5] rounded-full mix-blend-screen filter blur-[150px] opacity-20 pointer-events-none" />

        {/* Left Side: Form Container */}
        <div className="w-full lg:w-[45%] p-8 sm:p-14 z-10 flex flex-col justify-center">
          
          <div className="flex items-center gap-3 mb-10">
            <img src="/icon.png" alt="WebFarm" className="h-10" />
            {/* <h1 className="text-white text-2xl font-bold tracking-tight">WebFarm</h1> */}
          </div>

          <div className="mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              {mode === 'login' ? 'Welcome to WebFarm' : 'Join WebFarm'}
            </h2>
            <p className="text-[#a78bfa] text-sm leading-relaxed">
              {mode === 'login' 
                ? 'Welcome to the WebFarm family. Please login with your personal account or register.'
                : 'Create your organization workspace to access advanced CRM, project engines, and discovery queues.'}
            </p>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-6">
              
              <button
                type="button"
                onClick={() => loginWithGoogle()}
                disabled={loading}
                className="flex items-center justify-center gap-3 w-full py-3 px-4 bg-white hover:bg-gray-100 rounded-xl text-gray-900 font-semibold shadow-lg transition duration-200"
              >
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
                Sign in with Google
              </button>

              <div className="flex items-center gap-4 py-2">
                <div className="h-[1px] flex-1 bg-white/10"></div>
                <span className="text-xs text-white/40 font-semibold tracking-wider">OR</span>
                <div className="h-[1px] flex-1 bg-white/10"></div>
              </div>

              <div className="space-y-5">
                <div className="relative group">
                  <label className="absolute left-0 -top-2.5 text-[10px] uppercase font-bold text-[#8b5cf6]">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-transparent border-b border-white/20 pb-3 pt-2 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#8b5cf6] transition"
                    placeholder="Enter your email"
                  />
                </div>

                <div className="relative group pt-4">
                  <label className="absolute left-0 -top-0 text-[10px] uppercase font-bold text-[#8b5cf6]">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-transparent border-b border-white/20 pb-3 pt-2 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#8b5cf6] transition"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-[#a78bfa] text-xs">
                  <input type="checkbox" className="rounded bg-[#2e1b54] border-transparent focus:ring-0 w-4 h-4 text-[#8b5cf6]" />
                  Remember me
                </label>
                <a href="#" className="text-xs text-[#a78bfa] hover:text-white transition">Forget password?</a>
              </div>

              {errorMsg && <p className="text-xs font-bold text-red-400 text-center">{errorMsg}</p>}

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-4 rounded-xl bg-gradient-to-r from-[#8b5cf6] to-[#6d28d9] text-white font-bold text-sm shadow-lg shadow-[#8b5cf6]/30 hover:opacity-95 transition disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Get Started'}
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('register'); setWizardStep(1); setErrorMsg(''); }}
                  className="flex-1 py-4 rounded-xl border border-[#8b5cf6]/30 text-white font-bold text-sm hover:bg-[#8b5cf6]/10 transition"
                >
                  Register
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-6">
              
              {/* Wizard Progress Indicators */}
              <div className="flex gap-2 mb-8">
                {[1, 2, 3, 4].map(step => (
                  <div key={step} className={`h-1 flex-1 rounded-full ${step <= wizardStep ? 'bg-[#8b5cf6]' : 'bg-white/10'}`}></div>
                ))}
              </div>

              {wizardStep === 1 && (
                <div className="space-y-6 animate-slide-up">
                  <h3 className="text-white font-bold text-lg mb-2">1. Account Details</h3>
                  <div className="relative group">
                    <User className="absolute left-0 top-3 w-5 h-5 text-[#8b5cf6]" />
                    <input type="text" required placeholder="Your Full Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-transparent border-b border-white/20 pb-3 pt-3 pl-8 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#8b5cf6] transition" />
                  </div>
                  <div className="relative group">
                    <Mail className="absolute left-0 top-3 w-5 h-5 text-[#8b5cf6]" />
                    <input type="email" required placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-transparent border-b border-white/20 pb-3 pt-3 pl-8 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#8b5cf6] transition" />
                  </div>
                  <div className="relative group">
                    <Key className="absolute left-0 top-3 w-5 h-5 text-[#8b5cf6]" />
                    <input type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-transparent border-b border-white/20 pb-3 pt-3 pl-8 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#8b5cf6] transition" />
                  </div>
                </div>
              )}

              {wizardStep === 2 && (
                <div className="space-y-6 animate-slide-up">
                  <h3 className="text-white font-bold text-lg mb-2">2. Organization Profile</h3>
                  <div className="relative group">
                    <Building className="absolute left-0 top-3 w-5 h-5 text-[#8b5cf6]" />
                    <input type="text" required placeholder="Organization Name" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="w-full bg-transparent border-b border-white/20 pb-3 pt-3 pl-8 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#8b5cf6] transition" />
                  </div>
                  <div className="relative group">
                    <Briefcase className="absolute left-0 top-3 w-5 h-5 text-[#8b5cf6]" />
                    <select required value={industry} onChange={(e) => setIndustry(e.target.value)} className="w-full bg-transparent border-b border-white/20 pb-3 pt-3 pl-8 text-white text-sm focus:outline-none focus:border-[#8b5cf6] transition appearance-none cursor-pointer">
                      <option value="" disabled className="text-gray-500">Select Industry</option>
                      <option value="saas" className="text-black">SaaS / Technology</option>
                      <option value="agency" className="text-black">Digital Agency</option>
                      <option value="ecommerce" className="text-black">E-commerce</option>
                      <option value="other" className="text-black">Other</option>
                    </select>
                  </div>
                  <div className="relative group">
                    <Users className="absolute left-0 top-3 w-5 h-5 text-[#8b5cf6]" />
                    <select required value={size} onChange={(e) => setSize(e.target.value)} className="w-full bg-transparent border-b border-white/20 pb-3 pt-3 pl-8 text-white text-sm focus:outline-none focus:border-[#8b5cf6] transition appearance-none cursor-pointer">
                      <option value="" disabled className="text-gray-500">Company Size</option>
                      <option value="1-10" className="text-black">1-10 employees</option>
                      <option value="11-50" className="text-black">11-50 employees</option>
                      <option value="51-200" className="text-black">51-200 employees</option>
                      <option value="200+" className="text-black">200+ employees</option>
                    </select>
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="space-y-6 animate-slide-up">
                  <h3 className="text-white font-bold text-lg mb-2">3. Contact & Assets</h3>
                  <div className="relative group">
                    <Phone className="absolute left-0 top-3 w-5 h-5 text-[#8b5cf6]" />
                    <input type="tel" required placeholder="Business Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-transparent border-b border-white/20 pb-3 pt-3 pl-8 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#8b5cf6] transition" />
                  </div>
                  <div className="relative group">
                    <Globe className="absolute left-0 top-3 w-5 h-5 text-[#8b5cf6]" />
                    <input type="url" required placeholder="Website URL (https://)" value={website} onChange={(e) => setWebsite(e.target.value)} className="w-full bg-transparent border-b border-white/20 pb-3 pt-3 pl-8 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#8b5cf6] transition" />
                  </div>
                </div>
              )}

              {wizardStep === 4 && (
                <div className="space-y-6 animate-slide-up">
                  <h3 className="text-white font-bold text-lg mb-2">4. AI Integrations Setup</h3>
                  <p className="text-[#a78bfa] text-xs mb-4">Set your API keys to power the platform's AI and data enrichment capabilities. You can skip and set these later.</p>
                  
                  <div className="relative group">
                    <Settings className="absolute left-0 top-3 w-5 h-5 text-[#8b5cf6]" />
                    <input type="text" placeholder="OpenAI API Key (sk-...)" value={openAiKey} onChange={(e) => setOpenAiKey(e.target.value)} className="w-full bg-transparent border-b border-white/20 pb-3 pt-3 pl-8 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#8b5cf6] transition" />
                  </div>
                  <div className="relative group">
                    <Globe className="absolute left-0 top-3 w-5 h-5 text-[#8b5cf6]" />
                    <input type="text" placeholder="Google Maps API Key" value={googleMapsKey} onChange={(e) => setGoogleMapsKey(e.target.value)} className="w-full bg-transparent border-b border-white/20 pb-3 pt-3 pl-8 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#8b5cf6] transition" />
                  </div>
                  <div className="relative group">
                    <Briefcase className="absolute left-0 top-3 w-5 h-5 text-[#8b5cf6]" />
                    <input type="text" placeholder="JustDial API Key" value={justDialKey} onChange={(e) => setJustDialKey(e.target.value)} className="w-full bg-transparent border-b border-white/20 pb-3 pt-3 pl-8 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#8b5cf6] transition" />
                  </div>
                </div>
              )}

              {errorMsg && <p className="text-xs font-bold text-red-400 text-center">{errorMsg}</p>}
              {successMsg && <p className="text-xs font-bold text-emerald-400 text-center">{successMsg}</p>}

              <div className="flex gap-4 pt-4">
                {wizardStep > 1 && wizardStep < 4 && (
                  <button type="button" onClick={() => setWizardStep(wizardStep - 1)} className="px-5 py-4 rounded-xl border border-white/20 text-white hover:bg-white/5 transition flex items-center justify-center">
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                )}
                
                {wizardStep === 4 && (
                  <button type="button" onClick={(e) => handleRegister(e as any)} className="px-5 py-4 rounded-xl border border-white/20 text-white hover:bg-white/5 transition flex items-center justify-center whitespace-nowrap">
                    Skip for now
                  </button>
                )}
                
                <button
                  type="submit"
                  disabled={loading || !!successMsg}
                  className="flex-1 py-4 rounded-xl bg-gradient-to-r from-[#8b5cf6] to-[#6d28d9] text-white font-bold text-sm shadow-lg shadow-[#8b5cf6]/30 hover:opacity-95 transition flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (wizardStep < 3 ? 'Next Step' : wizardStep === 3 ? 'Complete Registration' : 'Save Integrations')}
                  {wizardStep < 3 && !loading && <ArrowRight className="w-4 h-4" />}
                </button>
              </div>

              <div className="text-center pt-2">
                <button type="button" onClick={() => { setMode('login'); setErrorMsg(''); setWizardStep(1); }} className="text-xs text-[#a78bfa] hover:text-white transition">
                  Already have an account? Sign In
                </button>
              </div>
            </form>
          )}

        </div>

        {/* Right Side: Isometric Illustration Graphic */}
        <div className="hidden lg:flex w-[55%] relative items-center justify-center bg-[#2a1354] overflow-hidden">
          
          {/* Glassmorphism Isometric Phone Graphic (CRM Profile) */}
          <div className="relative w-[300px] h-[550px] transform rotate-12 -skew-x-12 scale-110 z-10">
            {/* Phone Body */}
            <div className="absolute inset-0 bg-[#31175e]/90 backdrop-blur-xl rounded-[40px] border-4 border-[#8b5cf6]/50 shadow-[0_0_50px_rgba(139,92,246,0.3)] overflow-hidden">
              <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-5 bg-[#1b103c] rounded-full"></div>
              
              {/* Fake CRM UI inside Phone */}
              <div className="p-6 pt-16 space-y-5">
                
                {/* User Avatar & Name */}
                <div className="flex flex-col items-center mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] rounded-full flex items-center justify-center shadow-lg border-4 border-[#31175e] mb-3">
                    <User className="w-10 h-10 text-white" />
                  </div>
                  <div className="h-4 w-32 bg-white/20 rounded-full mb-2"></div>
                  <div className="h-2 w-20 bg-[#8b5cf6]/50 rounded-full"></div>
                </div>
                
                {/* CRM Data Blocks */}
                <div className="space-y-4">
                  <div className="h-24 bg-white/5 rounded-xl border border-white/10 p-4 relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/20 blur-xl rounded-full"></div>
                     <div className="flex justify-between items-start mb-3">
                       <div className="w-1/2 h-2 bg-white/20 rounded-full"></div>
                       <div className="w-6 h-6 bg-emerald-500/20 rounded-md flex items-center justify-center text-emerald-400 text-[10px] font-bold">100</div>
                     </div>
                     <div className="w-3/4 h-2 bg-white/10 rounded-full mb-3"></div>
                     <div className="w-full h-8 bg-gradient-to-r from-emerald-500/50 to-teal-500/20 rounded-lg mt-2"></div>
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="flex-1 h-20 bg-white/5 rounded-xl border border-white/10 p-4">
                      <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center mb-2 text-blue-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div className="w-full h-2 bg-white/10 rounded-full"></div>
                    </div>
                    <div className="flex-1 h-20 bg-white/5 rounded-xl border border-white/10 p-4">
                      <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center mb-2 text-purple-400">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div className="w-full h-2 bg-white/10 rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating CRM Lead Card */}
            <div className="absolute -left-32 top-32 w-64 bg-[#1b103c]/90 rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.4)] border border-[#8b5cf6]/30 p-5 transform -rotate-12 translate-z-20 backdrop-blur-md">
               <div className="flex items-center gap-3 mb-4">
                 <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-orange-400 to-pink-500 border-2 border-[#1b103c]"></div>
                 <div>
                   <div className="w-24 h-3 bg-white/80 rounded-full mb-1"></div>
                   <div className="w-16 h-2 bg-white/40 rounded-full"></div>
                 </div>
               </div>
               <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mb-3">
                 <div className="w-3/4 h-full bg-gradient-to-r from-orange-400 to-pink-500"></div>
               </div>
               <div className="flex justify-between items-center text-xs">
                 <span className="text-white/50">Deal Probability</span>
                 <span className="text-pink-400 font-bold">75%</span>
               </div>
            </div>

            {/* Floating Tech Metric Element */}
            <div className="absolute -right-16 bottom-40 w-56 bg-[#4c1d95]/90 backdrop-blur-md border border-cyan-400/40 rounded-xl shadow-[0_20px_40px_rgba(0,0,0,0.5)] p-4 transform rotate-12 flex items-center gap-4">
              <div className="w-12 h-12 bg-cyan-900/50 rounded-lg flex items-center justify-center border border-cyan-500/30">
                <Globe className="w-6 h-6 text-cyan-400" />
              </div>
              <div className="flex-1">
                <div className="text-cyan-400 font-bold text-xs uppercase mb-1">Discovery Queue</div>
                <div className="text-white font-bold text-xl">1,248</div>
                <div className="text-emerald-400 text-[10px] font-bold mt-1">+12% this week</div>
              </div>
            </div>

          </div>
          
          {/* Grid floor */}
          <div className="absolute -bottom-20 -left-40 w-[800px] h-[400px] border border-[#6d28d9]/20 transform rotate-45 z-0" style={{
            backgroundImage: 'linear-gradient(#6d28d920 1px, transparent 1px), linear-gradient(90deg, #6d28d920 1px, transparent 1px)',
            backgroundSize: '30px 30px'
          }}></div>

        </div>

      </div>
    </div>
    </>
  );
}
