"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, HelpCircle, Loader2, Menu, X } from 'lucide-react';

// CRM Modular sub-components
import CrmDashboardHeader from '../crm/CrmDashboardHeader';
import CrmLeadsList from '../crm/CrmLeadsList';
import CrmLeadDetailView from '../crm/CrmLeadDetailView';
import CrmSubscribersList from '../crm/CrmSubscribersList';
import CrmTeamPanel from '../crm/CrmTeamPanel';
import CrmSecurityConsole from '../crm/CrmSecurityConsole';
import CrmIntegrationsCenter from '../crm/CrmIntegrationsCenter';
import CrmTasksBoard from '../crm/CrmTasksBoard';
import CrmInsightsPanel from '../crm/CrmInsightsPanel';
import CrmLeadIntelligence from '../crm/CrmLeadIntelligence';
import CrmSowWorkspace from '../crm/CrmSowWorkspace';
import CrmContractWorkspace from '../crm/contracts';
import CrmProjectWorkspace from '../crm/projects';
import FinanceWorkspace from '../finance/FinanceWorkspace';
import { CompanyIntelligenceDashboard } from '../growth/CompanyIntelligenceDashboard';
import { WebsiteIntelligenceDashboard } from '../growth/WebsiteIntelligenceDashboard';
import { OpportunityDashboard } from '../growth/OpportunityDashboard';
import { LeadQualificationDashboard } from '../growth/LeadQualificationDashboard';
import { ProposalRecommendationDashboard } from '../growth/ProposalRecommendationDashboard';
import { AuditReportDashboard } from '../growth/AuditReportDashboard';
import { ExecutiveAssessmentDashboard } from '../growth/ExecutiveAssessmentDashboard';
import AdminSidebar from '../layout/AdminSidebar';
import AdminHeader from '../layout/AdminHeader';
import OverviewDashboard from '../dashboard/OverviewDashboard';
import BillingDashboard from './BillingDashboard';
import WhiteLabelSettings from './WhiteLabelSettings';
import ApiKeysManager from './ApiKeysManager';

import { Lead, Subscriber } from '../../types/crm';
import { apiClient } from "@/lib/apiClient";
import DiscoveryExecutionDashboard from '../growth/discovery/DiscoveryExecutionDashboard';

interface AdminDashboardProps {
  token: string;
}

const statusOptions = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'];
const priorityOptions = ['Low', 'Medium', 'High', 'Urgent'];
const executivesList = ['Unassigned', 'Sultan', 'Arshath', 'Arul', 'Deepak'];

export default function AdminDashboard({ token }: AdminDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<string>('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Selected Lead Details Drawer & Workspace
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [selectedLeadIdForDetailView, setSelectedLeadIdForDetailView] = useState<string | null>(null);
  const [updatingLead, setUpdatingLead] = useState(false);
  const [newNote, setNewNote] = useState('');

  // User session state
  const [currentUser, setCurrentUser] = useState<{ email?: string; username: string; role: string; name: string } | null>(null);
  const [crmUsers, setCrmUsers] = useState<any[]>([]);

  // Security blocked count and live event logging
  const [securityBlockedCount, setSecurityBlockedCount] = useState(0);
  const [securityEvents, setSecurityEvents] = useState<any[]>([]);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [industryFilter, setIndustryFilter] = useState('All');

  // Load current user session and security status
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const session = localStorage.getItem('crm_current_user');
      const storedToken = localStorage.getItem('crm_token');

      // Guard: if no session or no token, force redirect to login
      if (!session || !storedToken) {
        window.location.href = '/login';
        return;
      }

      const parsedUser = JSON.parse(session);
      // Ensure username is always a string (guard for old sessions)
      if (!parsedUser.username) {
        parsedUser.username = parsedUser.email?.split('@')[0] || parsedUser.name?.toLowerCase().replace(/\s/g, '') || 'admin';
      }
      setCurrentUser(parsedUser);
      if (parsedUser.role === 'Developer') {
        setActiveSubTab('my-tasks');
      } else {
        setActiveSubTab('overview');
      }
      
      const storedUsers = localStorage.getItem('crm_users');
      if (storedUsers) {
        let users = JSON.parse(storedUsers);
        // Wipe legacy dummy data if it exists
        if (users.some((u: any) => u.username === 'gulam' || u.username === 'sulthan')) {
          users = [{
            username: parsedUser.username,
            role: parsedUser.role || 'System Admin',
            name: parsedUser.name || 'System Admin',
            hash: 'xxx'
          }];
          localStorage.setItem('crm_users', JSON.stringify(users));
        }
        setCrmUsers(users);
      } else {
        const users = [{
          username: parsedUser.username,
          role: parsedUser.role || 'System Admin',
          name: parsedUser.name || 'System Admin',
          hash: 'xxx'
        }];
        localStorage.setItem('crm_users', JSON.stringify(users));
        setCrmUsers(users);
      }

      setSecurityBlockedCount(Number(sessionStorage.getItem('blocked_attempts_count') || 0));

      const handleBlockedAttempt = (e: Event) => {
        const customEvent = e as CustomEvent<{ count: number }>;
        if (customEvent.detail) {
          setSecurityBlockedCount(customEvent.detail.count);
          setSecurityEvents(prev => [
            {
              timestamp: new Date().toISOString(),
              type: 'Inspection Attempt Blocked',
              details: 'Unauthorized inspect shortcut or contextmenu prevented.'
            },
            ...prev.slice(0, 9)
          ]);
        }
      };

      window.addEventListener('security-blocked-attempt', handleBlockedAttempt as EventListener);
      return () => window.removeEventListener('security-blocked-attempt', handleBlockedAttempt as EventListener);
    }
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const leadsRes = await apiClient.fetch('/api/inquiries', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      let leadsData: Lead[] = [];
      if (leadsRes.ok) {
        const data = await leadsRes.json();
        leadsData = Array.isArray(data.inquiries) ? data.inquiries : [];
        setLeads(leadsData);
      } else {
        setErrorMsg('Failed to fetch CRM leads.');
      }

      const subsRes = await apiClient.fetch('/api/subscribers', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (subsRes.ok) {
        const data = await subsRes.json();
        setSubscribers(Array.isArray(data.subscribers) ? data.subscribers : []);
      }

      if (selectedLeadIdForDetailView) {
        const refreshed = leadsData.find(l => l.lead_id === selectedLeadIdForDetailView);
        if (refreshed) setSelectedLead(refreshed);
      } else if (selectedLead) {
        const refreshed = leadsData.find(l => l.id === selectedLead.id);
        if (refreshed) setSelectedLead(refreshed);
      }
    } catch (err) {
      setErrorMsg('Network error querying relational CRM databases.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleDeleteLead = async (id: number) => {
    if (!window.confirm('Delete this CRM lead permanently? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      const response = await apiClient.fetch(`/api/inquiries?id=${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setLeads(prev => prev.filter(l => l.id !== id));
        if (selectedLead?.id === id) {
          setSelectedLead(null);
          setSelectedLeadIdForDetailView(null);
        }
      } else {
        alert('Failed to delete lead.');
      }
    } catch {
      alert('Delete error.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteSub = async (id: number) => {
    if (!window.confirm('Remove this subscriber from the mailing database?')) return;
    try {
      const response = await apiClient.fetch(`/api/subscribers?id=${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setSubscribers(prev => prev.filter(s => s.id !== id));
      } else {
        alert('Failed to unsubscribe.');
      }
    } catch {
      alert('Network error removing subscriber.');
    }
  };

  const parseNotesThread = (notesString: string | undefined | null): any[] => {
    if (!notesString) return [];
    try {
      const parsed = JSON.parse(notesString);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {
      return [{
        id: 'legacy',
        author: 'System',
        role: 'Admin',
        text: notesString,
        timestamp: new Date().toISOString()
      }];
    }
    return [];
  };

  const handleUpdateLeadField = async (fieldsToUpdate: Partial<Lead>) => {
    if (!selectedLead) return;
    setUpdatingLead(true);
    try {
      const updatedHistory = JSON.parse(selectedLead.activity_history || '[]');
      const timestamp = new Date().toISOString();
      const execName = currentUser ? `${currentUser.name} (${currentUser.role})` : 'System';

      Object.entries(fieldsToUpdate).forEach(([key, val]) => {
        if (key === 'status') {
          updatedHistory.push({ timestamp, action: `Status changed to ${val}`, executive: execName });
        } else if (key === 'assigned_executive') {
          updatedHistory.push({ timestamp, action: `Executive assigned: ${val}`, executive: execName });
        } else if (key === 'priority') {
          updatedHistory.push({ timestamp, action: `Priority shifted to ${val}`, executive: execName });
        } else if (key === 'internal_notes') {
          updatedHistory.push({ timestamp, action: `Added collaboration note`, executive: execName });
        }
      });

      const payload = {
        id: selectedLead.id,
        ...fieldsToUpdate,
        activity_history: JSON.stringify(updatedHistory)
      };

      const response = await apiClient.fetch('/api/inquiries', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        await fetchData();
      } else {
        alert('Failed to sync CRM updates.');
      }
    } catch {
      alert('Network update failure.');
    } finally {
      setUpdatingLead(false);
    }
  };

  const handleUpdateLeadFieldFromList = async (leadId: string, field: string, val: any) => {
    const targetLead = leads.find(l => l.lead_id === leadId || String(l.id) === leadId);
    if (!targetLead) return;
    
    try {
      const updatedHistory = JSON.parse(targetLead.activity_history || '[]');
      const timestamp = new Date().toISOString();
      const execName = currentUser ? `${currentUser.name} (${currentUser.role})` : 'System';

      if (field === 'status') {
        updatedHistory.push({ timestamp, action: `Status changed to ${val}`, executive: execName });
      } else if (field === 'assigned_executive') {
        updatedHistory.push({ timestamp, action: `Executive assigned: ${val}`, executive: execName });
      } else if (field === 'priority') {
        updatedHistory.push({ timestamp, action: `Priority shifted to ${val}`, executive: execName });
      }

      const payload = {
        id: targetLead.id,
        [field]: val,
        activity_history: JSON.stringify(updatedHistory)
      };

      const response = await apiClient.fetch('/api/inquiries', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        await fetchData();
        if (selectedLead && selectedLead.id === targetLead.id) {
          setSelectedLead({ ...targetLead, [field]: val, activity_history: JSON.stringify(updatedHistory) });
        }
      } else {
        alert('Failed to sync CRM updates.');
      }
    } catch {
      alert('Network update failure.');
    }
  };

  const handleAddNote = async () => {
    if (!selectedLead || !newNote.trim() || !currentUser) return;
    
    const thread = parseNotesThread(selectedLead.internal_notes);
    const newComment = {
      id: Date.now().toString(),
      author: currentUser.name || currentUser.username,
      role: currentUser.role,
      text: newNote.trim(),
      timestamp: new Date().toISOString()
    };
    
    const updatedThread = [...thread, newComment];
    setNewNote('');
    await handleUpdateLeadField({ internal_notes: JSON.stringify(updatedThread) });
  };

  const handleExportLeads = () => {
    const headers = [
      'Lead ID', 'Created At', 'Name', 'Email', 'Phone', 'Company', 'Job Title',
      'Country', 'State', 'City', 'Service Required', 'Budget', 'Timeline',
      'Status', 'Priority', 'Executive', 'Device', 'Browser', 'IP Address',
      'Referrer', 'UTM Source', 'UTM Medium', 'UTM Campaign'
    ];
    const rows = filteredLeads.map(l => [
      l.lead_id, l.created_at, l.name, l.email, l.phone || '', l.company_name || '', l.job_title || '',
      l.country || '', l.state || '', l.city || '', l.service_required, l.budget, l.preferred_timeline || '',
      l.status, l.priority, l.assigned_executive, l.device || '', l.browser || '', l.ip_address || '',
      l.referral_source || '', l.utm_source || '', l.utm_medium || '', l.utm_campaign || ''
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF"
      + [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `webfarm_crm_leads_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportSubs = () => {
    const headers = ['Subscriber ID', 'Signed Up At', 'Name', 'Email', 'Consent Status', 'Opt-In verified'];
    const rows = subscribers.map(s => [
      s.subscriber_id, s.created_at, s.name, s.email, s.gdpr_consent ? 'Approved' : 'Missing', s.double_opt_in ? 'Verified' : 'Pending'
    ]);
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF"
      + [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `webfarm_newsletter_subs_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredLeads = leads.filter(l => {
    const isDev = currentUser?.role === 'Developer';
    if (isDev) {
      const exec = (l.assigned_executive || '').toLowerCase().trim();
      const name = (currentUser?.name || '').toLowerCase().trim();
      const user = (currentUser?.username || '').toLowerCase().trim();
      if (exec !== name && exec !== user) {
        return false;
      }
    }

    const matchesSearch =
      l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (l.company_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.lead_id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'All' || l.status === statusFilter;
    const matchesPriority = priorityFilter === 'All' || l.priority === priorityFilter;
    const matchesIndustry = industryFilter === 'All' || 
      (l.industry || 'Other').toLowerCase() === industryFilter.toLowerCase();

    return matchesSearch && matchesStatus && matchesPriority && matchesIndustry;
  });

  const isLeadAssignedToCurrentUser = (lead: Lead) => {
    if (!currentUser) return false;
    const nameToMatch = currentUser.name.toLowerCase().trim();
    const usernameToMatch = currentUser.username.toLowerCase().trim();
    const assigned = (lead.assigned_executive || '').toLowerCase().trim();
    return assigned === nameToMatch || assigned === usernameToMatch || assigned.includes(usernameToMatch);
  };

  const handleExportBackup = () => {
    const backupData = {
      leads,
      subscribers,
      tasks: JSON.parse(localStorage.getItem('crm_developer_tasks') || '[]'),
      timestamp: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `webfarm_crm_backup.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (!json.leads && !json.subscribers) {
          alert('Invalid backup file format.');
          return;
        }
        
        if (json.leads) setLeads(json.leads);
        if (json.subscribers) setSubscribers(json.subscribers);
        if (json.tasks) localStorage.setItem('crm_developer_tasks', JSON.stringify(json.tasks));
        alert('Database backup restored successfully into active session memory!');
      } catch (err) {
        alert('Failed to parse backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col md:flex-row h-full w-full overflow-hidden bg-transparent text-left pt-16 md:pt-0">
      
      {/* Mobile Top Bar */}
      <AdminHeader setIsSidebarOpen={setIsSidebarOpen} />

      {/* LEFT SIDEBAR (ERP Navigation) */}
      {!selectedLeadIdForDetailView && (
        <>
          <AdminSidebar
            isSidebarOpen={isSidebarOpen}
            setIsSidebarOpen={setIsSidebarOpen}
            currentUser={currentUser}
            activeSubTab={activeSubTab}
            setActiveSubTab={setActiveSubTab}
            setSelectedLead={setSelectedLead}
            fetchData={fetchData}
            loading={loading}
          />
        </>
      )}

      {/* RIGHT CONTENT AREA */}
      <div className="flex-1 overflow-y-auto relative bg-transparent hide-scrollbar">
         <div className="absolute top-0 left-0 w-full h-[600px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent pointer-events-none" />
         
         <div className="relative z-10 p-6 md:p-10 max-w-[1400px] mx-auto space-y-8 animate-fade-in">
           {errorMsg && (
             <div className="p-4 bg-red-950/20 border border-red-900/30 text-xs font-mono font-black text-red-400 rounded-xl uppercase tracking-wider text-center flex items-center justify-center gap-2">
               <AlertCircle className="w-4 h-4" />
               <span>{errorMsg}</span>
             </div>
           )}

           {loading ? (
             <div className="flex flex-col items-center justify-center py-40 text-gray-500 gap-4">
               <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
               <span className="text-xs font-mono font-bold uppercase tracking-widest animate-pulse">Querying ERP Tables...</span>
             </div>
           ) : (
             <div className="w-full">
                {selectedLeadIdForDetailView && selectedLead ? (
                  <CrmLeadDetailView
                    lead={selectedLead}
                    currentUser={currentUser}
                    updatingLead={updatingLead}
                    onBack={() => { setSelectedLeadIdForDetailView(null); setSelectedLead(null); }}
                    handleUpdateLeadField={handleUpdateLeadField}
                    handleAddNote={handleAddNote}
                    newNote={newNote}
                    setNewNote={setNewNote}
                    statusOptions={statusOptions}
                    priorityOptions={priorityOptions}
                    executivesList={executivesList}
                  />
                ) : (
                  <div className="space-y-6">
                    
                    {activeSubTab === 'overview' && (
                      <OverviewDashboard currentUser={currentUser} leads={leads} />
                    )}

                    {(activeSubTab === 'leads' || activeSubTab === 'assigned-leads') && (
                      <div className="space-y-6">
                        <div className="mb-4">
                          <h1 className="text-3xl font-black text-white">Leads Management</h1>
                          <p className="text-sm text-gray-400 font-mono mt-1">Pipeline & Active Opportunities</p>
                        </div>
                        <CrmLeadsList
                          leads={leads}
                          filteredLeads={filteredLeads}
                          searchTerm={searchTerm}
                          setSearchTerm={setSearchTerm}
                          statusFilter={statusFilter}
                          setStatusFilter={setStatusFilter}
                          priorityFilter={priorityFilter}
                          setPriorityFilter={setPriorityFilter}
                          industryFilter={industryFilter}
                          setIndustryFilter={setIndustryFilter}
                          handleExportLeads={handleExportLeads}
                          selectedLead={selectedLead}
                          setSelectedLead={setSelectedLead}
                          onOpenDetailView={(leadId) => {
                            const match = leads.find(l => l.lead_id === leadId);
                            if (match) { setSelectedLead(match); setSelectedLeadIdForDetailView(leadId); }
                          }}
                          handleUpdateLeadField={handleUpdateLeadFieldFromList}
                        />
                      </div>
                    )}

                    {activeSubTab === 'subscribers' && (
                      <div className="space-y-6">
                        <div className="mb-4"><h1 className="text-3xl font-black text-white">Newsletter Database</h1></div>
                        <CrmSubscribersList subscribers={subscribers} handleExportSubs={handleExportSubs} handleDeleteSub={handleDeleteSub} deletingSubId={deletingId} />
                      </div>
                    )}
                    
                    {/* SAAS ADMINISTRATION PANELS */}

                    {activeSubTab === 'team' && (
                      <div className="space-y-6">
                        <div className="mb-4"><h1 className="text-3xl font-black text-white">Team Collaboration</h1></div>
                        <CrmTeamPanel currentUser={currentUser} crmUsers={crmUsers} setCrmUsers={setCrmUsers} />
                      </div>
                    )}



                    {activeSubTab === 'branding' && (
                      <div className="space-y-6">
                        <div className="mb-4"><h1 className="text-3xl font-black text-white">White-Label Branding</h1></div>
                        <WhiteLabelSettings />
                      </div>
                    )}

                    {activeSubTab === 'api-keys' && (
                      <div className="space-y-6">
                        <div className="mb-4"><h1 className="text-3xl font-black text-white">API Keys</h1></div>
                        <ApiKeysManager />
                      </div>
                    )}
                    
                    {activeSubTab === 'security' && (
                      <div className="space-y-6">
                        <div className="mb-4"><h1 className="text-3xl font-black text-white">Security Console</h1></div>
                        <CrmSecurityConsole currentUser={currentUser} securityBlockedCount={securityBlockedCount} securityEvents={securityEvents} token={token} />
                      </div>
                    )}
                    
                    {activeSubTab === 'integrations' && (
                      <div className="space-y-6">
                        <div className="mb-4"><h1 className="text-3xl font-black text-white">Integrations</h1></div>
                        <CrmIntegrationsCenter />
                      </div>
                    )}

                    {activeSubTab === 'intel-finance' && (
                      <FinanceWorkspace />
                    )}
                    
                    {activeSubTab === 'my-tasks' && (
                      <div className="space-y-6">
                        <div className="mb-4"><h1 className="text-3xl font-black text-white">Developer Tasks</h1></div>
                        <CrmTasksBoard currentUser={currentUser} leads={leads} />
                      </div>
                    )}
                    
                    {activeSubTab === 'blogs' && (
                      <div className="space-y-6">
                        <div className="mb-4"><h1 className="text-3xl font-black text-white">Insights Publishing</h1></div>
                        <CrmInsightsPanel token={token} />
                      </div>
                    )}
                    
                    {/* SOW ENGINE WORKSPACE */}
                    {activeSubTab === 'intel-sow' && (
                      <div className="space-y-6">
                        <div className="mb-2">
                          <h1 className="text-3xl font-black text-white">SOW Engine</h1>
                          <p className="text-sm text-gray-400 font-mono mt-1">Statement of Work Builder & Management</p>
                        </div>
                        <CrmSowWorkspace token={token} />
                      </div>
                    )}
                    
                    {/* CONTRACT ENGINE WORKSPACE */}
                    {activeSubTab === 'intel-contracts' && (
                      <div className="space-y-6">
                        <div className="mb-2">
                          <h1 className="text-3xl font-black text-white">Contract Engine</h1>
                          <p className="text-sm text-gray-400 font-mono mt-1">Enterprise Contract Generation & Version Control</p>
                        </div>
                        <CrmContractWorkspace token={token} />
                      </div>
                    )}

                    {/* PROJECT ENGINE WORKSPACE */}
                    {activeSubTab === 'intel-projects' && (
                      <div className="space-y-6">
                        <div className="mb-2">
                          <h1 className="text-3xl font-black text-white">Project Engine</h1>
                          <p className="text-sm text-gray-400 font-mono mt-1">Delivery, Milestone & Task Management</p>
                        </div>
                        <CrmProjectWorkspace token={token} />
                      </div>
                    )}
                    
                    {/* LEAD INTELLIGENCE DYNAMIC TABS */}
                    {activeSubTab.startsWith('intel-') && !['intel-sow', 'intel-contracts', 'intel-projects', 'intel-finance'].includes(activeSubTab) && (
                      <div className="space-y-6">
                        <div className="mb-2">
                          <h1 className="text-3xl font-black text-white">Intelligence Engine</h1>
                          <p className="text-sm text-gray-400 font-mono mt-1">Research, Documents & Quotations</p>
                        </div>
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        <CrmLeadIntelligence token={token} leads={leads} forcedTab={activeSubTab.replace('intel-', '') as any} />
                      </div>
                    )}
                    
                    {/* GROWTH OS PIPELINES */}
                    {activeSubTab === 'growth-discovery' && (
                      <div className="space-y-6">
                        <div className="mb-4">
                          <h1 className="text-3xl font-black text-white">Discovery Engine</h1>
                          <p className="text-sm text-gray-400 font-mono mt-1">Google Places & Data Ingestion</p>
                        </div>
                        <DiscoveryExecutionDashboard onSelectJob={() => {}} />
                      </div>
                    )}

                    {activeSubTab === 'growth-company-intel' && (
                      <div className="space-y-6">
                        <CompanyIntelligenceDashboard />
                      </div>
                    )}

                    {activeSubTab === 'growth-website-intel' && (
                      <div className="space-y-6">
                        <WebsiteIntelligenceDashboard />
                      </div>
                    )}

                    {activeSubTab === 'growth-opportunities' && (
                      <div className="space-y-6">
                        <OpportunityDashboard />
                      </div>
                    )}

                    {activeSubTab === 'growth-qualification' && (
                      <div className="space-y-6">
                        <LeadQualificationDashboard />
                      </div>
                    )}

                    {activeSubTab === 'growth-recommendations' && (
                      <div className="space-y-6">
                        <ProposalRecommendationDashboard />
                      </div>
                    )}

                    {activeSubTab === 'growth-audit-reports' && (
                      <div className="space-y-6">
                        <AuditReportDashboard />
                      </div>
                    )}

                    {activeSubTab === 'growth-business-assessments' && (
                      <div className="space-y-6">
                        <ExecutiveAssessmentDashboard />
                      </div>
                    )}

                  </div>
                )}
             </div>
           )}
         </div>
      </div>
    </div>
  );
}
