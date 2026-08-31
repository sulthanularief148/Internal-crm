"use client";

import React, { useState, useEffect } from 'react';
import { Palette, Globe, Image as ImageIcon, CheckCircle, Loader2 } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

export default function WhiteLabelSettings() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [orgId, setOrgId] = useState<number | null>(null);
  
  const [domain, setDomain] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#0ea5e9');
  
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const userStr = localStorage.getItem('crm_current_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      setOrgId(user.organization_id);
      fetchSettings(user.organization_id);
    }
  }, []);

  const fetchSettings = async (id: number) => {
    setLoading(true);
    try {
      const res = await apiClient.fetch(`/api/tenant/settings?orgId=${id}`);
      const data = await res.json();
      if (data.success && data.organization) {
        setDomain(data.organization.domain || '');
        setLogoUrl(data.organization.logo_url || '');
        setPrimaryColor(data.organization.primary_color || '#0ea5e9');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgId) return;
    setSaving(true);
    setSaved(false);

    try {
      const res = await apiClient.fetch('/api/tenant/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organization_id: orgId,
          domain,
          logo_url: logoUrl,
          primary_color: primaryColor
        })
      });
      const data = await res.json();
      if (data.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Palette className="w-5 h-5 text-blue-400" />
          White-label Settings
        </h2>
        <p className="text-xs text-[var(--color-text-secondary)] mt-1">Customize the portal to match your brand identity.</p>
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="w-6 h-6 animate-spin text-blue-400" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <form onSubmit={handleSave} className="space-y-5">
            <div className="glass-panel p-6 rounded-2xl border border-[var(--border)] bg-[var(--card)]/50 space-y-4">
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase flex items-center gap-2">
                  <Globe className="w-3 h-3" /> Custom Domain
                </label>
                <div className="flex bg-[var(--background)] border border-[var(--border)] rounded-xl overflow-hidden">
                  <span className="px-3 py-2.5 text-xs text-[var(--color-text-secondary)] border-r border-[var(--border)] bg-[var(--card)]">https://</span>
                  <input
                    type="text"
                    value={domain}
                    onChange={e => setDomain(e.target.value)}
                    placeholder="portal.yourcompany.com"
                    className="w-full px-4 py-2.5 bg-transparent text-xs font-semibold text-[var(--color-text-primary)] focus:outline-none"
                  />
                </div>
                <p className="text-[10px] text-[var(--color-text-secondary)] mt-1">Point your CNAME record to cname.saasportal.com</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase flex items-center gap-2">
                  <ImageIcon className="w-3 h-3" /> Logo URL
                </label>
                <input
                  type="text"
                  value={logoUrl}
                  onChange={e => setLogoUrl(e.target.value)}
                  placeholder="https://example.com/logo.png"
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs font-semibold text-[var(--color-text-primary)] focus:border-blue-500 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase flex items-center gap-2">
                  <Palette className="w-3 h-3" /> Brand Primary Color
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={e => setPrimaryColor(e.target.value)}
                    className="w-10 h-10 rounded cursor-pointer bg-transparent border-0 p-0"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={e => setPrimaryColor(e.target.value)}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs font-mono font-semibold text-[var(--color-text-primary)] focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

            </div>
            
            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Save Settings</span>}
              {saved && <CheckCircle className="w-4 h-4 text-green-300 ml-2" />}
            </button>
          </form>

          {/* Preview Panel */}
          <div>
            <div className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase mb-2">Live Preview</div>
            <div className="w-full aspect-[4/3] rounded-2xl border border-[var(--border)] bg-[#05070a] overflow-hidden relative shadow-2xl">
              <div 
                className="w-full h-12 flex items-center px-4 border-b border-white/10"
                style={{ backgroundColor: primaryColor }}
              >
                {logoUrl ? (
                  <img src={logoUrl} alt="Logo" className="h-6 object-contain" />
                ) : (
                  <div className="font-bold text-white text-sm">Your Brand</div>
                )}
              </div>
              <div className="p-6 space-y-4">
                <div className="w-1/3 h-4 bg-white/10 rounded" />
                <div className="w-full h-20 bg-white/5 rounded border border-white/5" />
                <div 
                  className="w-1/4 h-8 rounded mt-4" 
                  style={{ backgroundColor: primaryColor }}
                />
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
