"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';

import CrmLeadsList from '../crm/CrmLeadsList';
import CrmLeadDetailView from '../crm/CrmLeadDetailView';
import CrmSubscribersList from '../crm/CrmSubscribersList';
import CrmInsightsPanel from '../crm/CrmInsightsPanel';
import AdminOverview from '../crm/AdminOverview';
import AdminSidebar, { AdminTab } from '../layout/AdminSidebar';
import AdminHeader from '../layout/AdminHeader';

import { Lead, Subscriber } from '../../types/crm';
import { apiClient } from "@/lib/apiClient";
import { LEAD_STATUSES, LEAD_PRIORITIES, EXECUTIVES } from '@/lib/adminConfig';

interface AdminDashboardProps {
  token: string;
}

type SessionUser = { email?: string; username: string; role: string; name: string };

const TAB_TITLES: Record<AdminTab, { title: string; subtitle: string }> = {
  overview: { title: 'Overview', subtitle: 'Pipeline health, new enquiries and audience at a glance' },
  leads: { title: 'Leads & Inquiries', subtitle: 'Every enquiry from the webfarmtech.com contact form' },
  subscribers: { title: 'Subscribers', subtitle: 'Newsletter sign-ups from the website' },
  blogs: { title: 'Blogs', subtitle: 'Write, edit and publish posts on webfarmtech.com/insights' },
};

function parseNotesThread(notesString: string | undefined | null) {
  if (!notesString) return [];
  try {
    const parsed = JSON.parse(notesString);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    return [{ id: 'legacy', author: 'System', role: 'Admin', text: notesString, timestamp: new Date().toISOString() }];
  }
  return [];
}

function csvCell(value: unknown) {
  const s = value == null ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

function downloadCsv(filename: string, headers: string[], rows: unknown[][]) {
  const csv = [headers.map(csvCell).join(','), ...rows.map(r => r.map(csvCell).join(','))].join('\r\n');
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function AdminDashboard({ token }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [detailLeadId, setDetailLeadId] = useState<string | null>(null);
  const [updatingLead, setUpdatingLead] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [currentUser] = useState<SessionUser | null>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('crm_current_user') || 'null');
      if (parsed && !parsed.username) {
        parsed.username = parsed.email?.split('@')[0] || parsed.name?.toLowerCase().replace(/\s/g, '') || 'admin';
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [industryFilter, setIndustryFilter] = useState('All');

  useEffect(() => {
    if (!currentUser || !localStorage.getItem('crm_token')) window.location.href = '/login';
  }, [currentUser]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [leadsRes, subsRes] = await Promise.all([
        apiClient.fetch('/api/inquiries', { headers: { Authorization: `Bearer ${token}` } }),
        apiClient.fetch('/api/subscribers', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (leadsRes.status === 401 || subsRes.status === 401) {
        localStorage.removeItem('crm_token');
        localStorage.removeItem('crm_current_user');
        window.location.href = '/login';
        return;
      }

      let leadsData: Lead[] = [];
      if (leadsRes.ok) {
        const data = await leadsRes.json();
        leadsData = Array.isArray(data.inquiries) ? data.inquiries : [];
        setLeads(leadsData);
      } else {
        setErrorMsg('Could not load leads. Try Refresh.');
      }

      if (subsRes.ok) {
        const data = await subsRes.json();
        setSubscribers(Array.isArray(data.subscribers) ? data.subscribers : []);
      }

      setSelectedLead(prev => (prev ? leadsData.find(l => l.id === prev.id) || prev : prev));
    } catch {
      setErrorMsg('Network error. Check your connection and try Refresh.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchData]);

  const actorName = currentUser ? `${currentUser.name} (${currentUser.role})` : 'System';

  const patchLead = async (lead: Lead, fields: Partial<Lead>) => {
    const history = parseNotesThread(lead.activity_history);
    const timestamp = new Date().toISOString();
    Object.entries(fields).forEach(([key, val]) => {
      if (key === 'status') history.push({ timestamp, action: `Status changed to ${val}`, executive: actorName });
      else if (key === 'assigned_executive') history.push({ timestamp, action: `Assigned to ${val}`, executive: actorName });
      else if (key === 'priority') history.push({ timestamp, action: `Priority changed to ${val}`, executive: actorName });
      else if (key === 'internal_notes') history.push({ timestamp, action: 'Added a note', executive: actorName });
    });

    const response = await apiClient.fetch('/api/inquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id: lead.id, ...fields, activity_history: JSON.stringify(history) }),
    });
    if (!response.ok) throw new Error('update failed');
    const updated = { ...lead, ...fields, activity_history: JSON.stringify(history) } as Lead;
    setLeads(prev => prev.map(l => (l.id === lead.id ? updated : l)));
    setSelectedLead(prev => (prev && prev.id === lead.id ? updated : prev));
  };

  const handleUpdateLeadField = async (fields: Partial<Lead>) => {
    if (!selectedLead) return;
    setUpdatingLead(true);
    try {
      await patchLead(selectedLead, fields);
    } catch {
      alert('Could not save the change. Please try again.');
    } finally {
      setUpdatingLead(false);
    }
  };

  const handleUpdateLeadFieldFromList = async (leadId: string, field: string, val: unknown) => {
    const target = leads.find(l => l.lead_id === leadId || String(l.id) === leadId);
    if (!target) return;
    try {
      await patchLead(target, { [field]: val } as Partial<Lead>);
    } catch {
      alert('Could not save the change. Please try again.');
    }
  };

  const handleAddNote = async () => {
    if (!selectedLead || !newNote.trim() || !currentUser) return;
    const thread = [
      ...parseNotesThread(selectedLead.internal_notes),
      {
        id: Date.now().toString(),
        author: currentUser.name || currentUser.username,
        role: currentUser.role,
        text: newNote.trim(),
        timestamp: new Date().toISOString(),
      },
    ];
    setNewNote('');
    await handleUpdateLeadField({ internal_notes: JSON.stringify(thread) });
  };

  const handleDeleteSub = async (id: number) => {
    if (!window.confirm('Remove this subscriber from the mailing list?')) return;
    setDeletingId(id);
    try {
      const response = await apiClient.fetch(`/api/subscribers?id=${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) setSubscribers(prev => prev.filter(s => s.id !== id));
      else alert('Could not remove the subscriber.');
    } catch {
      alert('Network error removing subscriber.');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredLeads = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return leads.filter(l => {
      const matchesSearch =
        (l.name || '').toLowerCase().includes(q) ||
        (l.email || '').toLowerCase().includes(q) ||
        (l.company_name || '').toLowerCase().includes(q) ||
        (l.lead_id || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || l.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || l.priority === priorityFilter;
      const matchesIndustry = industryFilter === 'All' || (l.industry || 'Other').toLowerCase() === industryFilter.toLowerCase();
      return matchesSearch && matchesStatus && matchesPriority && matchesIndustry;
    });
  }, [leads, searchTerm, statusFilter, priorityFilter, industryFilter]);

  const handleExportLeads = () => {
    downloadCsv(
      `webfarm-leads-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Lead ID', 'Created At', 'Name', 'Email', 'Phone', 'Company', 'Job Title', 'Country', 'State', 'City',
        'Service Required', 'Budget', 'Timeline', 'Status', 'Priority', 'Assigned To', 'Device', 'Browser',
        'Referrer', 'UTM Source', 'UTM Medium', 'UTM Campaign'],
      filteredLeads.map(l => [
        l.lead_id, l.created_at, l.name, l.email, l.phone, l.company_name, l.job_title, l.country, l.state, l.city,
        l.service_required, l.budget, l.preferred_timeline, l.status, l.priority, l.assigned_executive, l.device,
        l.browser, l.referral_source, l.utm_source, l.utm_medium, l.utm_campaign,
      ]),
    );
  };

  const handleExportSubs = () => {
    downloadCsv(
      `webfarm-subscribers-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Subscriber ID', 'Signed Up At', 'Name', 'Email', 'Consent', 'Email Verified'],
      subscribers.map(s => [
        s.subscriber_id, s.created_at, s.name, s.email, s.gdpr_consent ? 'Yes' : 'No', s.double_opt_in ? 'Verified' : 'Pending',
      ]),
    );
  };

  const openLead = (leadId: string) => {
    const match = leads.find(l => l.lead_id === leadId);
    if (match) {
      setSelectedLead(match);
      setDetailLeadId(leadId);
    }
  };

  const goTo = (tab: AdminTab, status?: string) => {
    setActiveTab(tab);
    setSelectedLead(null);
    setDetailLeadId(null);
    if (status) setStatusFilter(status);
  };

  const header = TAB_TITLES[activeTab];

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {!detailLeadId && (
        <AdminSidebar
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          currentUser={currentUser}
          activeTab={activeTab}
          onNavigate={(tab) => goTo(tab)}
          fetchData={fetchData}
          loading={loading}
          counts={{
            leads: leads.filter(l => l.status === 'New').length,
            subscribers: subscribers.length,
          }}
        />
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <AdminHeader setIsSidebarOpen={setIsSidebarOpen} />

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-[1360px] mx-auto p-4 md:p-6 lg:p-8 space-y-6 animate-fade-in">
            {errorMsg && (
              <div className="p-3.5 bg-red-500/5 border border-red-500/15 text-[13px] font-medium text-red-400 rounded-xl flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {detailLeadId && selectedLead ? (
              <CrmLeadDetailView
                lead={selectedLead}
                currentUser={currentUser}
                updatingLead={updatingLead}
                onBack={() => { setDetailLeadId(null); setSelectedLead(null); }}
                handleUpdateLeadField={handleUpdateLeadField}
                handleAddNote={handleAddNote}
                newNote={newNote}
                setNewNote={setNewNote}
                statusOptions={[...LEAD_STATUSES]}
                priorityOptions={[...LEAD_PRIORITIES]}
                executivesList={[...EXECUTIVES]}
              />
            ) : (
              <>
                <div className="pb-1">
                  <h1 className="text-xl font-semibold text-white tracking-tight">{header.title}</h1>
                  <p className="text-[13px] text-zinc-500 mt-1">{header.subtitle}</p>
                </div>

                {loading && activeTab !== 'blogs' ? (
                  <div className="flex flex-col items-center justify-center py-32 gap-3">
                    <div className="w-10 h-10 rounded-full bg-violet-500/10 flex items-center justify-center">
                      <Loader2 className="w-5 h-5 animate-spin text-violet-400" />
                    </div>
                    <span className="text-[13px] text-zinc-500">Loading data…</span>
                  </div>
                ) : (
                  <>
                    {activeTab === 'overview' && (
                      <AdminOverview leads={leads} subscribers={subscribers} onOpenLead={openLead} onGoTo={goTo} />
                    )}
                    {activeTab === 'leads' && (
                      <CrmLeadsList
                        leads={leads} filteredLeads={filteredLeads}
                        searchTerm={searchTerm} setSearchTerm={setSearchTerm}
                        statusFilter={statusFilter} setStatusFilter={setStatusFilter}
                        priorityFilter={priorityFilter} setPriorityFilter={setPriorityFilter}
                        industryFilter={industryFilter} setIndustryFilter={setIndustryFilter}
                        handleExportLeads={handleExportLeads}
                        selectedLead={selectedLead} setSelectedLead={setSelectedLead}
                        onOpenDetailView={openLead}
                        handleUpdateLeadField={handleUpdateLeadFieldFromList}
                      />
                    )}
                    {activeTab === 'subscribers' && (
                      <CrmSubscribersList
                        subscribers={subscribers} handleExportSubs={handleExportSubs}
                        handleDeleteSub={handleDeleteSub} deletingSubId={deletingId}
                      />
                    )}
                    {activeTab === 'blogs' && <CrmInsightsPanel token={token} />}
                  </>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
