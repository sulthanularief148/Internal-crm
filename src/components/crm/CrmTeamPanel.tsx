"use client";

import React, { useState } from 'react';
import { Plus, Trash2, Users } from 'lucide-react';

import { User } from '../../types/crm';

interface CrmTeamPanelProps {
  currentUser: { username: string; role: string; name: string } | null;
  crmUsers: User[];
  setCrmUsers: (users: User[]) => void;
}

export default function CrmTeamPanel({
  currentUser,
  crmUsers,
  setCrmUsers
}: CrmTeamPanelProps) {
  // Form states for creating new team members
  const [newTeamUsername, setNewTeamUsername] = useState('');
  const [newTeamPassword, setNewTeamPassword] = useState('');
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamRole, setNewTeamRole] = useState('Developer');

  // SHA-256 password hashing helper
  const hashPassword = async (pwd: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(pwd);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const handleRegisterAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamUsername.trim() || !newTeamPassword.trim() || !newTeamName.trim()) {
      alert('Please fill out all fields.');
      return;
    }

    const hashed = await hashPassword(newTeamPassword);
    const newUser = {
      username: newTeamUsername.trim().toLowerCase(),
      hash: hashed,
      role: newTeamRole,
      name: newTeamName.trim()
    };

    const updatedList = [...crmUsers, newUser];
    setCrmUsers(updatedList);
    localStorage.setItem('crm_users', JSON.stringify(updatedList));

    setNewTeamUsername('');
    setNewTeamPassword('');
    setNewTeamName('');
    alert(`Successfully added ${newTeamName} as ${newTeamRole}!`);
  };

  return (
    <div className="lg:col-span-12 space-y-6 animate-fade-in text-left">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* User management controls (Admin-only) */}
        <div className="glass-panel p-6 rounded-3xl border border-[var(--border)] bg-[var(--card)]/90 space-y-4 md:col-span-1">
          <div className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-[#2563eb]" />
            <h3 className="font-display font-black text-base text-[var(--color-text-primary)]">Add Team Member</h3>
          </div>
          <p className="text-[11px] text-[var(--color-text-secondary)] font-semibold leading-relaxed">
            Register a new executive and assign role permissions. Password will be dynamically hashed via SHA-256.
          </p>

          {['Admin', 'Owner', 'System Admin'].includes(currentUser?.role || '') ? (
            <form onSubmit={handleRegisterAccount} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-[var(--color-text-secondary)] uppercase">Full Name</label>
                <input
                  type="text"
                  required
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="e.g. Deepak Kumar"
                  className="w-full px-3.5 py-2 bg-[var(--input)] border border-[var(--border)] rounded-xl text-xs font-semibold text-[var(--color-text-primary)] focus:outline-none focus:border-[#2563eb]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-[var(--color-text-secondary)] uppercase">Username</label>
                <input
                  type="text"
                  required
                  value={newTeamUsername}
                  onChange={(e) => setNewTeamUsername(e.target.value)}
                  placeholder="e.g. deepak"
                  className="w-full px-3.5 py-2 bg-[var(--input)] border border-[var(--border)] rounded-xl text-xs font-semibold text-[var(--color-text-primary)] focus:outline-none focus:border-[#2563eb]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-[var(--color-text-secondary)] uppercase">Temporary Password</label>
                <input
                  type="password"
                  required
                  value={newTeamPassword}
                  onChange={(e) => setNewTeamPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 bg-[var(--input)] border border-[var(--border)] rounded-xl text-xs font-semibold text-[var(--color-text-primary)] focus:outline-none focus:border-[#2563eb]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-[var(--color-text-secondary)] uppercase">Role Permission Hierarchy</label>
                <select
                  value={newTeamRole}
                  onChange={(e) => setNewTeamRole(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[var(--input)] border border-[var(--border)] rounded-xl text-xs font-bold text-[var(--color-text-primary)] focus:outline-none cursor-pointer"
                >
                  <option value="Admin">Admin (Full Control)</option>
                  <option value="Manager">Manager (Edit Scopes &amp; assignees)</option>
                  <option value="Developer">Developer (Assigned tasks only)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#8b5cf6] text-white font-bold text-xs hover:opacity-95 transition cursor-pointer"
              >
                Register Account
              </button>
            </form>
          ) : (
            <div className="p-4 bg-[var(--input)] rounded-2xl border border-[var(--border)] text-center text-xs font-mono font-bold text-[var(--color-text-secondary)]">
              // RESTRICTED<br />Only Admins can modify team structures.
            </div>
          )}
        </div>

        {/* Team members list directory */}
        <div className="glass-panel p-6 rounded-3xl border border-[var(--border)] bg-[var(--card)]/90 space-y-4 md:col-span-2">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#8b5cf6]" />
            <h3 className="font-display font-black text-base text-[var(--color-text-primary)]">Active Collaborative Directory</h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--color-text-secondary)] font-bold">
                  <th className="pb-3 uppercase tracking-wider font-mono text-[9px]">Name</th>
                  <th className="pb-3 uppercase tracking-wider font-mono text-[9px]">Username</th>
                  <th className="pb-3 uppercase tracking-wider font-mono text-[9px]">Role</th>
                  <th className="pb-3 uppercase tracking-wider font-mono text-[9px] text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/40 font-semibold text-[var(--color-text-primary)]">
                {crmUsers.map((u: User, i: number) => (
                  <tr key={i} className="hover:bg-[var(--input)]/10 transition-colors">
                    <td className="py-3.5 pr-2">{u.name}</td>
                    <td className="py-3.5 pr-2 font-mono">{u.username}</td>
                    <td className="py-3.5 pr-2">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                        u.role === 'Admin' ? 'bg-red-500/10 border-red-500/20 text-red-500' :
                        u.role === 'Manager' ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' :
                        'bg-[#2563eb]/10 border-[#2563eb]/20 text-[#2563eb]'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 text-center">
                      {['Admin', 'Owner', 'System Admin'].includes(currentUser?.role || '') && u.username !== currentUser?.username ? (
                        <button
                          onClick={() => {
                            if (confirm(`Revoke CRM console access for ${u.name}?`)) {
                              const filtered = crmUsers.filter((user: User) => user.username !== u.username);
                              setCrmUsers(filtered);
                              localStorage.setItem('crm_users', JSON.stringify(filtered));
                            }
                          }}
                          className="text-red-500 hover:underline cursor-pointer flex items-center justify-center gap-1 mx-auto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Revoke</span>
                        </button>
                      ) : (
                        <span className="text-[var(--color-text-secondary)]/30 font-mono text-[10px] select-none">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
