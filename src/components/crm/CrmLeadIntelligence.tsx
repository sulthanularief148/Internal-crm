"use client";

import React, { useState, useEffect } from 'react';
import { 
  FileText, Search, Shield, Cpu, Sparkles, AlertTriangle, 
  CheckCircle2, Plus, ArrowLeft, Printer, RefreshCw, Trash2, HelpCircle,
  Briefcase, Users, Link2, Calendar, FileText as ProposalIcon, BarChart2,
  MapPin, Globe, Phone, Mail, Clock, Info, CheckCircle, Copy, ExternalLink, Archive,
  UserPlus, MessageSquare, Send, CheckSquare, PlusCircle, Copy as DuplicateIcon
} from 'lucide-react';
import { Lead } from '../../types/crm';
import CrmQuotationsWorkspace from './CrmQuotationsWorkspace';
import CompanyResearchIntake from './intelligence/CompanyResearchIntake';
import DocumentGeneratorDrawer from './intelligence/DocumentGeneratorDrawer';
import CompanyProfileDrawer from './intelligence/CompanyProfileDrawer';

import { apiClient } from "@/lib/apiClient";

interface CrmLeadIntelligenceProps {
  token: string;
  leads: Lead[];
  forcedTab?: 'dashboard' | 'research' | 'followup-planner' | 'documents' | 'quotations' | 'audit-engine';
}

import { 
  CompanyResearch, 
  CompanyAudit, 
  CompanyContact, 
  CommunicationLog, 
  Followup, 
  MeetingNotes, 
  CompanyDocument 
} from '../../types/crm-intelligence';

import { useLeadIntelligence } from '../../hooks/useLeadIntelligence';
export default function CrmLeadIntelligence({ token, leads, forcedTab }: CrmLeadIntelligenceProps) {
  // Navigation Tabs: 'dashboard' | 'research' | 'followup-planner' | 'documents' | 'quotations' | 'audit-engine'
  const [activeModuleTab, setActiveModuleTab] = useState<'dashboard' | 'research' | 'followup-planner' | 'documents' | 'quotations' | 'audit-engine'>('dashboard');

  useEffect(() => {
    if (forcedTab) setActiveModuleTab(forcedTab);
  }, [forcedTab]);

  // Detail Drawer Tabs (for selected company): 'profile' | 'decision-makers' | 'outreach'
  const [activeDetailTab, setActiveDetailTab] = useState<'profile' | 'decision-makers' | 'outreach'>('profile');

  // ─── STATE ARRAYS ────────────────────────────────────────────────
  
  const {
    researches, setResearches,
    unlinkedAudits, setUnlinkedAudits,
    allCompanyAudits, setAllCompanyAudits,
    contactsList, setContactsList,
    communicationsList, setCommunicationsList,
    followupsList, setFollowupsList,
    meetingsList, setMeetingsList,
    documentsList, setDocumentsList,
    workspaceLoading,
    loadWorkspaceData
  } = useLeadIntelligence(token);

  const [selectedResearch, setSelectedResearch] = useState<any | null>(null);
  const [researchAudits, setResearchAudits] = useState<any[]>([]);
  const [selectedResearchAudit, setSelectedResearchAudit] = useState<any | null>(null);
  const [selectedDocument, setSelectedDocument] = useState<any | null>(null);
  
  const [selectedContactForLog, setSelectedContactForLog] = useState<string>('');
  const [contactName, setContactName] = useState('');
  const [contactDesignation, setContactDesignation] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactLinkedin, setContactLinkedin] = useState('');
  const [contactNotes, setContactNotes] = useState('');
  const [contactComm, setContactComm] = useState<'Email' | 'LinkedIn' | 'WhatsApp' | 'Phone'>('Email');
  const [commType, setCommType] = useState<'LinkedIn' | 'Email' | 'WhatsApp' | 'Phone Call' | 'Video Meeting' | 'In-Person Meeting' | 'Internal Note'>('Email');
  const [commSummary, setCommSummary] = useState('');
  const [commOutcome, setCommOutcome] = useState('');
  const [commNextAction, setCommNextAction] = useState('');
  const [selectedContactForMeeting, setSelectedContactForMeeting] = useState('');
  const [meetingType, setMeetingType] = useState('Discovery Call');
  const [meetingAttendees, setMeetingAttendees] = useState('');
  
  
  const [meetingDate, setMeetingDate] = useState('');
  const [meetingSummary, setMeetingSummary] = useState('');
  const [meetingPainPoints, setMeetingPainPoints] = useState('');
  const [meetingBudget, setMeetingBudget] = useState('');
  const [meetingReqs, setMeetingReqs] = useState('');
  const [meetingTimeline, setMeetingTimeline] = useState('');
  const [meetingNextSteps, setMeetingNextSteps] = useState('');
  const [meetingOutcome, setMeetingOutcome] = useState('');

  const [isResearchAuditing, setIsResearchAuditing] = useState(false);
  const [researchAuditProgress, setResearchAuditProgress] = useState(0);


  
  const [selectedCompanyForFollowup, setSelectedCompanyForFollowup] = useState('');
  const [followupDate, setFollowupDate] = useState('');
  const [followupPriority, setFollowupPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [followupAction, setFollowupAction] = useState('Email Follow-up');
  const [followupNotes, setFollowupNotes] = useState('');
  
  const [selectedContactForFollowup, setSelectedContactForFollowup] = useState<string>('');
  const [selectedCompanyForDoc, setSelectedCompanyForDoc] = useState<string>('');
  const [selectedDocTypeForCreation, setSelectedDocTypeForCreation] = useState<string>('Proposal');

  const [editDocValue, setEditDocValue] = useState<any>(0);
  const [editDocStatus, setEditDocStatus] = useState<any>('');
  const [editDocNotes, setEditDocNotes] = useState<any>('');
  const [editSecSummary, setEditSecSummary] = useState<any>('');
  const [editSecChallenges, setEditSecChallenges] = useState<any>('');
  const [editSecObjectives, setEditSecObjectives] = useState<any>('');
  const [editSecSolution, setEditSecSolution] = useState<any>('');
  const [editSecScope, setEditSecScope] = useState<any>('');
  const [editSecModules, setEditSecModules] = useState<any>('');
  const [editSecDeliverables, setEditSecDeliverables] = useState<any>('');
  const [editSecTechStack, setEditSecTechStack] = useState<any>('');
  const [editSecTimeline, setEditSecTimeline] = useState<any>('');
  const [editSecMilestones, setEditSecMilestones] = useState<any>('');
  const [editSecSupport, setEditSecSupport] = useState<any>('');
  const [editSecMaintenance, setEditSecMaintenance] = useState<any>('');
  const [editSecAssumptions, setEditSecAssumptions] = useState<any>('');
  const [editSecExclusions, setEditSecExclusions] = useState<any>('');
  const [editSecWhyWebFarm, setEditSecWhyWebFarm] = useState<any>('');
  const [editSecNextSteps, setEditSecNextSteps] = useState<any>('');
  const [editInvBillTo, setEditInvBillTo] = useState<any>('');
  const [editInvDate, setEditInvDate] = useState<any>('');
  const [editInvTerms, setEditInvTerms] = useState<any>('');
  const [editInvLineItems, setEditInvLineItems] = useState<any>('');
  const [editInvNotes, setEditInvNotes] = useState<any>('');
  const [editQuotValid, setEditQuotValid] = useState<any>('');
  const [editQuotScope, setEditQuotScope] = useState<any>('');
  const [editQuotBreakdown, setEditQuotBreakdown] = useState<any>('');
  const [editQuotNotes, setEditQuotNotes] = useState<any>('');
  const [editCapCompetencies, setEditCapCompetencies] = useState<any>('');
  const [editCapPerformance, setEditCapPerformance] = useState<any>('');
  const [editCapDifferentiators, setEditCapDifferentiators] = useState<any>('');
  const [editProfMission, setEditProfMission] = useState<any>('');
  const [editProfStory, setEditProfStory] = useState<any>('');

  const [editProfMilestones, setEditProfMilestones] = useState<any>('');

  // ─── AUDIT ENGINE STATE ────────────────────────────────────────
  const [isAuditingUnlinked, setIsAuditingUnlinked] = useState(false);
  const [auditProgressUnlinked, setAuditProgressUnlinked] = useState(0);
  const [selectedUnlinkedAudit, setSelectedUnlinkedAudit] = useState<any | null>(null);
  const [unlinkedUrl, setUnlinkedUrl] = useState('');

  // ─── SEARCH/FILTER/SORT/PAGINATION STATE ──────────────────────
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [tierFilter, setTierFilter] = useState('All');
  const [sortBy, setSortBy] = useState('updated_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // ─── COMPANY RESEARCH INTAKE FORM STATE ──────────────────────
  const [companyName, setCompanyName] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState('');
  const [tier, setTier] = useState<'Tier 1' | 'Tier 2' | 'Tier 3'>('Tier 2');
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [linkedinCompany, setLinkedinCompany] = useState('');
  const [notes, setNotes] = useState('');

  const handleResetForm = () => {
    setCompanyName(''); setWebsite(''); setIndustry(''); setTier('Tier 2');
    setCountry(''); setState(''); setCity(''); setCompanySize('');
    setPhone(''); setEmail(''); setLinkedinCompany(''); setNotes('');
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !website) {
      alert('Company Name and Website are required.');
      return;
    }
    try {
      const res = await apiClient.fetch('/api/company-research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ company_name: companyName, website, industry, tier, country, state, city, company_size: companySize, phone, email, linkedin_company: linkedinCompany, notes })
      });
      if (res.ok) {
        const data = await res.json();
        setResearches(prev => [data.research, ...prev]);
        handleResetForm();
        alert('Company research entry created successfully!');
      } else {
        const err = await res.json();
        alert(err.message || 'Failed to save company.');
      }
    } catch {
      alert('Connection error saving company research.');
    }
  };

  // ─── DOCUMENT DOWNLOAD / CONTEXT ───────────────────────────────
  const handleDownloadDoc = (doc: any) => {
    const content = typeof doc.content_json === 'string' ? JSON.parse(doc.content_json || '{}') : (doc.content_json || {});
    const text = Object.entries(content).map(([k, v]) => `=== ${k.replace(/_/g, ' ').toUpperCase()} ===\n${v}`).join('\n\n');
    const blob = new Blob([`${doc.document_type} - ${doc.document_number} V${doc.version}\n\n${text}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.document_number}_V${doc.version}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateDocumentContext = (doc: any) => {
    const company = researches.find(r => r.id === doc.company_research_id);
    return company ? `Company: ${company.company_name}\nWebsite: ${company.website}\nIndustry: ${company.industry || 'N/A'}\nDocument Type: ${doc.document_type}` : 'No company context available.';
  };

  // ─── DOCUMENT CREATION STATE ──────────────────────────────────
  const [docTemplateType, setDocTemplateType] = useState('Standard');
  const [docValueInput, setDocValueInput] = useState('5000');


  // Load selected company research attributes (audits, etc.)
  useEffect(() => {
    if (selectedResearch) {
      const audits = allCompanyAudits.filter(a => a.company_research_id === selectedResearch.id);
      setResearchAudits(audits);
      if (audits.length > 0) {
        setSelectedResearchAudit(audits[0]);
      } else {
        setSelectedResearchAudit(null);
      }
    } else {
      setResearchAudits([]);
      setSelectedResearchAudit(null);
    }
  }, [selectedResearch, allCompanyAudits]);

  // Load editor content when selectedDocument updates
  useEffect(() => {
    if (selectedDocument) {
      const content = parseJsonField(selectedDocument.content_json);
      setEditDocValue(selectedDocument.document_value);
      setEditDocStatus(selectedDocument.status);
      setEditDocNotes(selectedDocument.notes || '');

      // Reset all sections first
      setEditSecSummary(content.executive_summary || '');
      setEditSecChallenges(content.client_challenges || '');
      setEditSecObjectives(content.business_objectives || '');
      setEditSecSolution(content.proposed_solution || '');
      setEditSecScope(content.project_scope || '');
      setEditSecModules(content.modules || '');
      setEditSecDeliverables(content.deliverables || '');
      setEditSecTechStack(content.tech_stack || '');
      setEditSecTimeline(content.timeline || '');
      setEditSecMilestones(content.milestones || '');
      setEditSecSupport(content.support || '');
      setEditSecMaintenance(content.maintenance || '');
      setEditSecAssumptions(content.assumptions || '');
      setEditSecExclusions(content.exclusions || '');
      setEditSecWhyWebFarm(content.why_webfarm || '');
      setEditSecNextSteps(content.next_steps || '');

      setEditInvBillTo(content.bill_to || '');
      setEditInvDate(content.invoice_date || '');
      setEditInvTerms(content.payment_terms || '');
      setEditInvLineItems(content.line_items || '');
      setEditInvNotes(content.notes || '');

      setEditQuotValid(content.valid_until || '');
      setEditQuotScope(content.estimated_scope || '');
      setEditQuotBreakdown(content.pricing_breakdown || '');
      setEditQuotNotes(content.notes || '');

      setEditCapCompetencies(content.core_competencies || '');
      setEditCapPerformance(content.past_performance || '');
      setEditCapDifferentiators(content.company_differentiators || '');

      setEditProfMission(content.mission_statement || '');
      setEditProfStory(content.founder_story || '');
      setEditProfMilestones(content.key_milestones || '');
    }
  }, [selectedDocument]);

  // ─── PARSE JSON FIELD HELPER ────────────────────────────────────
  const parseJsonField = (val: any) => {
    if (!val) return {};
    if (typeof val === 'object') return val;
    try {
      return JSON.parse(val);
    } catch {
      return {};
    }
  };

  // ─── HANDLERS FOR COMPANY RESEARCH WORKSPACE ────────────────────
  const handleUpdateStatus = async (id: number, nextStatus: CompanyResearch['status']) => {
    try {
      const res = await apiClient.fetch('/api/company-research', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id, status: nextStatus })
      });
      if (res.ok) {
        setResearches(prev => prev.map(c => c.id === id ? { ...c, status: nextStatus, updated_at: new Date().toISOString() } : c));
        if (selectedResearch && selectedResearch.id === id) {
          setSelectedResearch((prev: any) => prev ? { ...prev, status: nextStatus } : null);
        }
      }
    } catch {
      alert('Error updating status.');
    }
  };

  // ─── HANDLERS FOR MODULE 1: DECISION MAKERS ──────────────────────
  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResearch || !contactName || !contactDesignation) {
      alert('Company Selection, Contact Name, and Designation are required.');
      return;
    }

    try {
      const res = await apiClient.fetch('/api/company-contacts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          company_research_id: selectedResearch.id,
          full_name: contactName,
          designation: contactDesignation,
          email: contactEmail,
          phone: contactPhone,
          linkedin_url: contactLinkedin,
          notes: contactNotes,
          pref_comm: contactComm,
          linkedin_stage: 'Connection Request'
        })
      });

      if (res.ok) {
        const data = await res.json();
        const newContact: CompanyContact = {
          id: data.id,
          company_research_id: selectedResearch.id,
          full_name: contactName,
          designation: contactDesignation,
          email: contactEmail,
          phone: contactPhone,
          linkedin_url: contactLinkedin,
          notes: contactNotes,
          pref_comm: contactComm,
          linkedin_stage: 'Connection Request',
          status: 'Active',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        setContactsList(prev => [newContact, ...prev]);
        setContactName('');
        setContactDesignation('');
        setContactEmail('');
        setContactPhone('');
        setContactLinkedin('');
        setContactNotes('');
        alert('Contact cataloged successfully!');
      }
    } catch {
      alert('Connection error saving decision maker.');
    }
  };

  const handleUpdateLinkedinStage = async (id: number, stage: CompanyContact['linkedin_stage']) => {
    try {
      const res = await apiClient.fetch('/api/company-contacts', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id, linkedin_stage: stage })
      });
      if (res.ok) {
        setContactsList(prev => prev.map(c => c.id === id ? { ...c, linkedin_stage: stage, updated_at: new Date().toISOString() } : c));
      }
    } catch {
      alert('Error updating stages.');
    }
  };

  const handleArchiveContact = async (id: number) => {
    try {
      const res = await apiClient.fetch('/api/company-contacts', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id, status: 'Archived' })
      });
      if (res.ok) {
        setContactsList(prev => prev.map(c => c.id === id ? { ...c, status: 'Archived', updated_at: new Date().toISOString() } : c));
      }
    } catch {
      alert('Error archiving contact.');
    }
  };

  // ─── HANDLERS FOR MODULE 3: COMMUNICATIONS ──────────────────────
  const handleSaveCommunicationLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContactForLog || !commSummary) {
      alert('Contact and Summary are required.');
      return;
    }

    try {
      const res = await apiClient.fetch('/api/communications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          contact_id: parseInt(selectedContactForLog),
          activity_date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
          activity_type: commType,
          summary: commSummary,
          outcome: commOutcome,
          next_action: commNextAction,
          created_by: 'WebFarm Consultant'
        })
      });

      if (res.ok) {
        const data = await res.json();
        const newLog: CommunicationLog = {
          id: data.id,
          contact_id: parseInt(selectedContactForLog),
          activity_date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
          activity_type: commType,
          summary: commSummary,
          outcome: commOutcome,
          next_action: commNextAction,
          created_by: 'WebFarm Consultant',
          created_at: new Date().toISOString()
        };
        setCommunicationsList(prev => [newLog, ...prev]);
        setCommSummary('');
        setCommOutcome('');
        setCommNextAction('');
        alert('Communication logged successfully!');
      }
    } catch {
      alert('Connection error.');
    }
  };

  // ─── HANDLERS FOR MODULE 4: FOLLOW-UPS ───────────────────────────
  const handleSaveFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetCompanyId = selectedResearch ? selectedResearch.id : parseInt(selectedCompanyForFollowup);
    if (!targetCompanyId || !followupDate) {
      alert('Company selection and Follow-up Date are required.');
      return;
    }

    try {
      const res = await apiClient.fetch('/api/followups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          company_research_id: targetCompanyId,
          contact_id: selectedContactForFollowup ? parseInt(selectedContactForFollowup) : null,
          followup_date: followupDate,
          priority: followupPriority,
          notes: followupNotes,
          status: 'Upcoming'
        })
      });

      if (res.ok) {
        const data = await res.json();
        const newFollowup: Followup = {
          id: data.id,
          company_research_id: targetCompanyId,
          contact_id: selectedContactForFollowup ? parseInt(selectedContactForFollowup) : null,
          followup_date: followupDate,
          priority: followupPriority,
          notes: followupNotes,
          status: 'Upcoming',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        setFollowupsList(prev => [newFollowup, ...prev]);
        setFollowupDate('');
        setFollowupNotes('');
        alert('Follow-up scheduled.');
      }
    } catch {
      alert('Connection error.');
    }
  };

  const handleToggleFollowupComplete = async (id: number, currentStatus: Followup['status']) => {
    const nextStatus = currentStatus === 'Completed' ? 'Upcoming' : 'Completed';
    try {
      const res = await apiClient.fetch('/api/followups', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id, status: nextStatus })
      });
      if (res.ok) {
        setFollowupsList(prev => prev.map(f => f.id === id ? { ...f, status: nextStatus, updated_at: new Date().toISOString() } : f));
      }
    } catch {
      alert('Connection error.');
    }
  };

  // ─── HANDLERS FOR MODULE 5: MEETINGS ─────────────────────────────
  const handleSaveMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResearch || !meetingDate || !meetingSummary) {
      alert('Company Selection, Meeting Date, and Discussion Summary are required.');
      return;
    }

    try {
      const res = await apiClient.fetch('/api/meetings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          company_research_id: selectedResearch.id,
          contact_id: selectedContactForMeeting ? parseInt(selectedContactForMeeting) : null,
          meeting_date: meetingDate,
          meeting_type: meetingType,
          attendees: meetingAttendees,
          summary: meetingSummary,
          requirements: meetingReqs,
          pain_points: meetingPainPoints,
          budget_notes: meetingBudget,
          timeline: meetingTimeline,
          next_steps: meetingNextSteps,
          outcome: meetingOutcome
        })
      });

      if (res.ok) {
        const data = await res.json();
        const newMeeting: MeetingNotes = {
          id: data.id,
          company_research_id: selectedResearch.id,
          contact_id: selectedContactForMeeting ? parseInt(selectedContactForMeeting) : null,
          meeting_date: meetingDate,
          meeting_type: meetingType,
          attendees: meetingAttendees,
          summary: meetingSummary,
          requirements: meetingReqs,
          pain_points: meetingPainPoints,
          budget_notes: meetingBudget,
          timeline: meetingTimeline,
          next_steps: meetingNextSteps,
          outcome: meetingOutcome,
          created_at: new Date().toISOString()
        };
        setMeetingsList(prev => [newMeeting, ...prev]);
        setMeetingDate('');
        setMeetingAttendees('');
        setMeetingSummary('');
        setMeetingReqs('');
        setMeetingPainPoints('');
        setMeetingBudget('');
        setMeetingTimeline('');
        setMeetingNextSteps('');
        setMeetingOutcome('');
        
        // Auto-generate proposal via Commercial Engine
        try {
          await apiClient.fetch('/api/commercial/generate-proposal', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              customerId: selectedResearch.id,
              meetingId: data.id
            })
          });
          alert('Meeting scoping record saved! A Proposal has been auto-generated based on this meeting and previous intelligence data.');
        } catch (err) {
          alert('Meeting saved, but auto-proposal generation failed.');
        }
      }
    } catch {
      alert('Connection error.');
    }
  };

  // ─── ONE-CLICK AUDIT TRIGGER ─────────────────────────────────────
  const handleRunCompanyAudit = async (company: CompanyResearch) => {
    if (isResearchAuditing) return;

    setIsResearchAuditing(true);
    setResearchAuditProgress(15);

    const setProgress = (p: number) => {
      setTimeout(() => setResearchAuditProgress(p), p * 15);
    };

    setProgress(35);
    setProgress(55);
    setProgress(75);
    setProgress(95);

    try {
      const res = await apiClient.fetch('/api/company-audits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          company_research_id: company.id,
          website_url: company.website
        })
      });

      if (res.ok) {
        const data = await res.json();
        setResearchAuditProgress(100);
        
        setTimeout(() => {
          setAllCompanyAudits(prev => [data.audit, ...prev]);
          setResearches(prev => prev.map(c => c.id === company.id ? { ...c, status: 'Audited' } : c));
          if (selectedResearch && selectedResearch.id === company.id) {
            setSelectedResearch((prev: any) => prev ? { ...prev, status: 'Audited' } : null);
          }
          setIsResearchAuditing(false);
          setResearchAuditProgress(0);
          alert('✔ Audit crawl completed successfully and logged as version V' + data.audit.version);
        }, 500);
      } else {
        const err = await res.json();
        alert(err.message || 'Audit crawl execution failed.');
        setIsResearchAuditing(false);
      }
    } catch {
      alert('Network error initiating crawler diagnostics.');
      setIsResearchAuditing(false);
    }
  };

  // ─── UNLINKED AUDIT TRIGGER ──────────────────────────────────────
  const handleRunUnlinkedAudit = async (url: string) => {
    if (isAuditingUnlinked) return;

    setIsAuditingUnlinked(true);
    setAuditProgressUnlinked(20);

    setTimeout(() => setAuditProgressUnlinked(50), 400);
    setTimeout(() => setAuditProgressUnlinked(80), 800);

    try {
      const res = await apiClient.fetch('/api/audits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ website_url: url })
      });

      if (res.ok) {
        const data = await res.json();
        setAuditProgressUnlinked(100);
        setTimeout(() => {
          setUnlinkedAudits(prev => [data.audit, ...prev]);
          setSelectedUnlinkedAudit(data.audit);
          setIsAuditingUnlinked(false);
          setAuditProgressUnlinked(0);
          alert('✔ Domain diagnostics completed successfully.');
        }, 300);
      } else {
        const err = await res.json();
        alert(err.message || 'Audit failed.');
        setIsAuditingUnlinked(false);
      }
    } catch {
      alert('Network error.');
      setIsAuditingUnlinked(false);
    }
  };

  // ─── REUSABLE DOCUMENT ENGINE OPERATIONS ───────────────────────
  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCompanyForDoc) {
      alert('Please select a target company.');
      return;
    }

    try {
      const res = await apiClient.fetch('/api/company-documents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          company_research_id: parseInt(selectedCompanyForDoc),
          document_type: selectedDocTypeForCreation,
          template_type: docTemplateType,
          document_value: parseFloat(docValueInput) || 5000.00,
          created_by: 'WebFarm Operations'
        })
      });

      if (res.ok) {
        const data = await res.json();
        loadWorkspaceData();
        setSelectedCompanyForDoc('');
        alert(`✔ Document ${data.document_number} V${data.version} created successfully!`);
      }
    } catch {
      alert('Error creating document.');
    }
  };

  const handleUpdateDocumentContent = async () => {
    if (!selectedDocument) return;

    let content: any = {};
    if (selectedDocument.document_type === 'Invoice') {
      content = {
        bill_to: editInvBillTo,
        invoice_date: editInvDate,
        payment_terms: editInvTerms,
        line_items: editInvLineItems,
        notes: editInvNotes
      };
    } else if (selectedDocument.document_type === 'Quotation') {
      content = {
        valid_until: editQuotValid,
        estimated_scope: editQuotScope,
        pricing_breakdown: editQuotBreakdown,
        notes: editQuotNotes
      };
    } else if (selectedDocument.document_type === 'Capability Statement') {
      content = {
        core_competencies: editCapCompetencies,
        past_performance: editCapPerformance,
        company_differentiators: editCapDifferentiators
      };
    } else if (selectedDocument.document_type === 'Company Profile') {
      content = {
        mission_statement: editProfMission,
        founder_story: editProfStory,
        key_milestones: editProfMilestones
      };
    } else {
      // Proposal / SOW / Contract
      content = {
        executive_summary: editSecSummary,
        client_challenges: editSecChallenges,
        business_objectives: editSecObjectives,
        proposed_solution: editSecSolution,
        project_scope: editSecScope,
        modules: editSecModules,
        deliverables: editSecDeliverables,
        tech_stack: editSecTechStack,
        timeline: editSecTimeline,
        milestones: editSecMilestones,
        support: editSecSupport,
        maintenance: editSecMaintenance,
        assumptions: editSecAssumptions,
        exclusions: editSecExclusions,
        why_webfarm: editSecWhyWebFarm,
        next_steps: editSecNextSteps
      };
    }

    try {
      const res = await apiClient.fetch('/api/company-documents', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          id: selectedDocument.id,
          document_value: editDocValue,
          status: editDocStatus,
          notes: editDocNotes,
          content_json: content
        })
      });

      if (res.ok) {
        setDocumentsList(prev => prev.map(d => d.id === selectedDocument.id ? { 
          ...d, 
          document_value: editDocValue, 
          status: editDocStatus, 
          notes: editDocNotes,
          content_json: JSON.stringify(content),
          updated_at: new Date().toISOString() 
        } : d));
        alert('Document content updated successfully.');
      }
    } catch {
      alert('Error updating document content.');
    }
  };

  const handleDuplicateDocument = async (doc: CompanyDocument) => {
    try {
      const res = await apiClient.fetch('/api/company-documents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          company_research_id: doc.company_research_id,
          document_type: doc.document_type,
          is_duplication: true,
          source_content: doc.content_json,
          document_value: doc.document_value,
          notes: `Duplicate of ${doc.document_number} V${doc.version}`,
          created_by: 'WebFarm Operations'
        })
      });

      if (res.ok) {
        const data = await res.json();
        loadWorkspaceData();
        alert(`✔ Duplicated successfully as Version V${data.version}`);
      }
    } catch {
      alert('Error duplicating document.');
    }
  };

  const handleDeleteDocument = async (id: number) => {
    if (!confirm('Are you sure you want to delete this document version?')) return;
    try {
      const res = await apiClient.fetch(`/api/company-documents?id=${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setDocumentsList(prev => prev.filter(d => d.id !== id));
        setSelectedDocument(null);
        alert('Document version deleted.');
      }
    } catch {
      alert('Error deleting document.');
    }
  };

  // ─── COMPUTE DASHBOARD METRICS ───────────────────────────────────
  // Decision Maker Stats
  const activeContacts = contactsList.filter(c => c.status === 'Active');
  const totalDecisionMakers = activeContacts.length;
  const linkedinSent = activeContacts.filter(c => c.linkedin_stage !== 'Connection Request').length;
  const linkedinAccepted = activeContacts.filter(c => c.linkedin_stage !== 'Connection Request' && c.linkedin_stage !== 'Accepted').length;
  const repliesReceived = activeContacts.filter(c => c.linkedin_stage === 'Reply Received' || c.linkedin_stage === 'Follow-up 1' || c.linkedin_stage === 'Follow-up 2' || c.linkedin_stage === 'Meeting Requested' || c.linkedin_stage === 'Meeting Scheduled' || c.linkedin_stage === 'Proposal Shared' || c.linkedin_stage === 'Closed').length;
  const meetingsScheduled = activeContacts.filter(c => c.linkedin_stage === 'Meeting Scheduled' || c.linkedin_stage === 'Proposal Shared' || c.linkedin_stage === 'Closed').length;
  const proposalsPending = activeContacts.filter(c => c.linkedin_stage === 'Proposal Shared').length;
  const closedCount = activeContacts.filter(c => c.linkedin_stage === 'Closed').length;
  const conversionRate = totalDecisionMakers > 0 ? Math.round((closedCount / totalDecisionMakers) * 100) : 0;

  // Follow-up Stats
  const todayStr = new Date().toISOString().split('T')[0];
  const incompleteFollowups = followupsList.filter(f => f.status !== 'Completed');
  const followupsDue = incompleteFollowups.length;
  const followupsToday = incompleteFollowups.filter(f => f.followup_date.startsWith(todayStr));
  const followupsOverdue = incompleteFollowups.filter(f => new Date(f.followup_date).getTime() < new Date(todayStr).getTime() && !f.followup_date.startsWith(todayStr));

  // Document Engine Stats
  const totalDocs = documentsList.length;
  const docDraft = documentsList.filter(d => d.status === 'Draft').length;
  const docShared = documentsList.filter(d => d.status === 'Shared').length;
  const docAccepted = documentsList.filter(d => d.status === 'Accepted').length;
  const docRejected = documentsList.filter(d => d.status === 'Rejected').length;
  const docValues = documentsList.map(d => Number(d.document_value) || 0);
  const avgDocValue = totalDocs > 0 ? Math.round(docValues.reduce((a, b) => a + b, 0) / totalDocs) : 0;
  const docAcceptanceRate = (docAccepted + docRejected) > 0 ? Math.round((docAccepted / (docAccepted + docRejected)) * 100) : 0;

  // ─── FILTERS & SEARCH FOR COMPANY RESEARCH LIST (Bug Fix) ─────────
  const filteredResearches = researches.filter(c => {
    // Robust null checks to avoid 'Cannot read properties of undefined'
    if (!c || !c.company_name || !c.website) return false;

    const q = searchQuery.toLowerCase();
    const matchesSearch = 
      c.company_name.toLowerCase().includes(q) ||
      c.website.toLowerCase().includes(q) ||
      (c.industry || '').toLowerCase().includes(q) ||
      (c.city || '').toLowerCase().includes(q);

    const matchesStatus = statusFilter === 'All' ? true : 
      statusFilter === 'Ready for Proposal' ? (c.status === 'Audited' || c.status === 'Ready for Audit' || c.status === 'Contacted') :
      c.status === statusFilter;
    const matchesTier = tierFilter === 'All' || c.tier === tierFilter;

    return matchesSearch && matchesStatus && matchesTier;
  });

  const sortedResearches = [...filteredResearches].sort((a, b) => {
    let valA = a[sortBy as keyof CompanyResearch] || '';
    let valB = b[sortBy as keyof CompanyResearch] || '';

    if (sortBy === 'created_at' || sortBy === 'updated_at') {
      const timeA = new Date(valA as string).getTime();
      const timeB = new Date(valB as string).getTime();
      return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
    }

    valA = String(valA).toLowerCase();
    valB = String(valB).toLowerCase();
    if (valA < valB) return sortOrder === 'desc' ? 1 : -1;
    if (valA > valB) return sortOrder === 'desc' ? -1 : 1;
    return 0;
  });

  const totalPages = Math.ceil(sortedResearches.length / itemsPerPage);
  const paginatedResearches = sortedResearches.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // ─── RENDER HELPER STYLES ────────────────────────────────────────
  const getStatusStyle = (s: CompanyResearch['status']) => {
    switch (s) {
      case 'Researching': return 'bg-blue-500/10 text-blue-500 border border-blue-500/20';
      case 'Ready for Audit': return 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20';
      case 'Audited': return 'bg-green-500/10 text-green-500 border border-green-500/20';
      case 'Contacted': return 'bg-purple-500/10 text-purple-400 border border-purple-500/20';
      case 'Archived': return 'bg-white/10 text-[var(--color-text-secondary)] border border-white/10';
    }
  };

  const getTierBadge = (t: CompanyResearch['tier']) => {
    switch (t) {
      case 'Tier 1': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'Tier 2': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'Tier 3': return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
    }
  };

  const getDocStatusStyle = (s: CompanyDocument['status']) => {
    switch (s) {
      case 'Draft': return 'bg-gray-500/15 text-gray-400 border border-gray-500/25';
      case 'Internal Review': return 'bg-yellow-500/15 text-yellow-500 border border-yellow-500/25';
      case 'Ready': return 'bg-blue-500/15 text-blue-400 border border-blue-500/25';
      case 'Shared': return 'bg-purple-500/15 text-purple-400 border border-purple-500/25';
      case 'Accepted': return 'bg-green-500/15 text-green-400 border border-green-500/25';
      case 'Rejected': return 'bg-red-500/15 text-red-400 border border-red-500/25';
      case 'Expired': return 'bg-white/10 text-gray-500 border border-white/10';
    }
  };

  const linkedinStages = [
    'Connection Request', 'Accepted', 'Message Sent', 'Reply Received', 
    'Follow-up 1', 'Follow-up 2', 'Meeting Requested', 'Meeting Scheduled', 'Proposal Shared', 'Closed'
  ];

  return (
    <div className="w-full text-left space-y-6">

      {/* ─── TAB 1: OUTREACH DASHBOARD (Module 6 Stats & Charts) ──────── */}
      {activeModuleTab === 'dashboard' && (
        <div className="space-y-8 animate-fade-in">
          
          {/* Decision Maker Outreach Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-[var(--card)]/90 border border-[var(--border)] rounded-2xl space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)] block">Decision Makers</span>
              <span className="text-3xl font-display font-black text-white block">{totalDecisionMakers}</span>
              <span className="text-[9px] text-[var(--color-text-secondary)] block">Researched corporate profiles</span>
            </div>
            <div className="p-5 bg-[var(--card)]/90 border border-[var(--border)] rounded-2xl space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)] block">LinkedIn outreach</span>
              <span className="text-3xl font-display font-black text-blue-400 block">{linkedinSent}</span>
              <span className="text-[9px] text-[var(--color-text-secondary)] block">Requests: {linkedinSent} | Accepted: {linkedinAccepted}</span>
            </div>
            <div className="p-5 bg-[var(--card)]/90 border border-[var(--border)] rounded-2xl space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)] block">Meetings Scheduled</span>
              <span className="text-3xl font-display font-black text-purple-400 block">{meetingsScheduled}</span>
              <span className="text-[9px] text-[var(--color-text-secondary)] block">Conversations: {repliesReceived} replies</span>
            </div>
            <div className="p-5 bg-[var(--card)]/90 border border-[var(--border)] rounded-2xl space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)] block">Closed Deals / Rate</span>
              <span className="text-3xl font-display font-black text-green-400 block">{conversionRate}%</span>
              <span className="text-[9px] text-[var(--color-text-secondary)] block">{closedCount} closed accounts</span>
            </div>
          </div>

          {/* Activity Feed and Follow-up Reminders */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left: Follow-up Status Tracker */}
            <div className="lg:col-span-7 p-6 bg-[var(--card)]/90 border border-[var(--border)] rounded-3xl space-y-6">
              <div>
                <h3 className="font-display font-black text-sm text-[var(--color-text-primary)]">Calendar Follow-up Queue</h3>
                <p className="text-[11px] text-[var(--color-text-secondary)] mt-1">Pending outreach sequences and scheduled touchpoints.</p>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                  <span className="text-[9px] font-mono text-red-400 uppercase font-black tracking-wider block">Overdue</span>
                  <span className="text-xl font-bold text-white block mt-1">{followupsOverdue.length}</span>
                </div>
                <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                  <span className="text-[9px] font-mono text-yellow-500 uppercase font-black tracking-wider block">Today</span>
                  <span className="text-xl font-bold text-white block mt-1">{followupsToday.length}</span>
                </div>
                <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                  <span className="text-[9px] font-mono text-blue-400 uppercase font-black tracking-wider block">Total Pending</span>
                  <span className="text-xl font-bold text-white block mt-1">{followupsDue}</span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                {followupsToday.map(f => {
                  const comp = researches.find(r => r.id === f.company_research_id);
                  const contact = contactsList.find(c => c.id === f.contact_id);
                  return (
                    <div key={f.id} className="p-3 bg-yellow-500/5 border border-yellow-500/10 rounded-xl flex justify-between items-center text-xs">
                      <div>
                        <span className="font-bold text-white block">{comp?.company_name}</span>
                        <span className="text-[10px] text-[var(--color-text-secondary)] font-mono block">Contact: {contact?.full_name || 'General Office'}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-500 font-mono text-[9px] font-bold">TODAY</span>
                    </div>
                  );
                })}
                {followupsToday.length === 0 && (
                  <p className="text-center py-6 text-xs text-[var(--color-text-secondary)] italic">No follow-ups due today.</p>
                )}
              </div>
            </div>

            {/* Right: Scoping & Budget Notes */}
            <div className="lg:col-span-5 p-6 bg-[var(--card)]/90 border border-[var(--border)] rounded-3xl space-y-6">
              <div>
                <h3 className="font-display font-black text-sm text-[var(--color-text-primary)]">Key Corporate Pain Points</h3>
                <p className="text-[11px] text-[var(--color-text-secondary)] mt-1">Stated budget limits, framework bottlenecks, and next steps.</p>
              </div>

              {meetingsList.length > 0 ? (
                <div className="space-y-3">
                  {meetingsList.slice(0, 3).map(m => {
                    const comp = researches.find(r => r.id === m.company_research_id);
                    return (
                      <div key={m.id} className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-2 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white">{comp?.company_name}</span>
                          <span className="text-[9px] text-[var(--color-text-secondary)] font-mono">{m.meeting_date}</span>
                        </div>
                        {m.pain_points && (
                          <p className="text-[10px] text-[var(--color-text-secondary)] leading-relaxed"><span className="text-red-400 font-bold">Pain Points:</span> {m.pain_points}</p>
                        )}
                        {m.budget_notes && (
                          <p className="text-[10px] text-green-400 font-mono"><span className="opacity-70">Budget Cap:</span> {m.budget_notes}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-center py-10 text-xs text-[var(--color-text-secondary)] italic">No scoping records found.</p>
              )}
            </div>

          </div>

        </div>
      )}

      {/* ─── TAB: QUOTATIONS ────────────────────────── */}
      {activeModuleTab === 'quotations' && (
        <CrmQuotationsWorkspace token={token} researches={researches} />
      )}

      {/* ─── TAB 2: COMPANY RESEARCH & CONTACTS DRAWERS ─────────────── */}
      {activeModuleTab === 'research' && (
        <div className="space-y-6 animate-fade-in">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT PANEL: RESEARCH INPUT FORM */}
            <div className="lg:col-span-4 p-6 bg-[var(--card)]/90 border border-[var(--border)] rounded-3xl space-y-6">
              <div>
                <h3 className="font-display font-black text-sm text-[var(--color-text-primary)]">Company Research Intake</h3>
                <p className="text-[11px] text-[var(--color-text-secondary)] mt-1">Manual intake before running diagnostic audits.</p>
              </div>

              <form onSubmit={handleSaveCompany} className="space-y-4 text-xs font-semibold text-[var(--color-text-secondary)]">
                
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Company Name *</label>
                  <input
                    type="text" required placeholder="e.g. Acme Corporation"
                    value={companyName} onChange={e => setCompanyName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Website URL *</label>
                  <input
                    type="text" required placeholder="e.g. acme.com"
                    value={website} onChange={e => setWebsite(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Industry</label>
                    <input
                      type="text" placeholder="e.g. Technology"
                      value={industry} onChange={e => setIndustry(e.target.value)}
                      className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Classification Tier</label>
                    <select
                      value={tier} onChange={e => setTier(e.target.value as any)}
                      className="w-full px-3 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold cursor-pointer"
                    >
                      <option value="Tier 1">Tier 1 (Enterprise)</option>
                      <option value="Tier 2">Tier 2 (Mid-Market)</option>
                      <option value="Tier 3">Tier 3 (Growth SMB)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Country</label>
                    <input
                      type="text" placeholder="US"
                      value={country} onChange={e => setCountry(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">State</label>
                    <input
                      type="text" placeholder="NY"
                      value={state} onChange={e => setState(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">City</label>
                    <input
                      type="text" placeholder="New York"
                      value={city} onChange={e => setCity(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Company Size</label>
                    <input
                      type="text" placeholder="e.g. 50-200"
                      value={companySize} onChange={e => setCompanySize(e.target.value)}
                      className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Corporate Phone</label>
                    <input
                      type="text" placeholder="Phone coordinates"
                      value={phone} onChange={e => setPhone(e.target.value)}
                      className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Contact Email</label>
                  <input
                    type="email" placeholder="contact@acme.com"
                    value={email} onChange={e => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">LinkedIn Company URL</label>
                  <input
                    type="text" placeholder="linkedin.com/company/acme"
                    value={linkedinCompany} onChange={e => setLinkedinCompany(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase tracking-wider text-[var(--color-text-primary)]">Operational Notes</label>
                  <textarea
                    rows={3} placeholder="Add specific outreach notes..."
                    value={notes} onChange={e => setNotes(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#8b5cf6] text-white font-black uppercase tracking-widest cursor-pointer shadow-md hover:opacity-95 text-[10px]"
                  >
                    Save Company
                  </button>
                  <button
                    type="button" onClick={handleResetForm}
                    className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold cursor-pointer transition text-[10px]"
                  >
                    Reset
                  </button>
                </div>

              </form>
            </div>

            {/* RIGHT PANEL: RESEARCH LIST */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Search and filter Toolbar */}
              <div className="p-5 bg-[var(--card)]/90 border border-[var(--border)] rounded-3xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3.5 top-3 w-4 h-4 text-[var(--color-text-secondary)]" />
                    <input
                      type="text"
                      placeholder="Search profiles..."
                      value={searchQuery}
                      onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                      className="w-full pl-10 pr-4 py-2 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl text-xs focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[var(--color-text-secondary)]">
                    <div>
                      <select
                        value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                        className="px-2.5 py-1.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-lg text-[10px] text-[var(--color-text-primary)] cursor-pointer focus:outline-none"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Researching">Researching</option>
                        <option value="Ready for Audit">Ready for Audit</option>
                        <option value="Audited">Audited</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Archived">Archived</option>
                        <option value="Ready for Proposal">Ready for Proposal</option>
                      </select>
                    </div>

                    <div>
                      <select
                        value={tierFilter} onChange={e => { setTierFilter(e.target.value); setCurrentPage(1); }}
                        className="px-2.5 py-1.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-lg text-[10px] text-[var(--color-text-primary)] cursor-pointer focus:outline-none"
                      >
                        <option value="All">All Tiers</option>
                        <option value="Tier 1">Tier 1</option>
                        <option value="Tier 2">Tier 2</option>
                        <option value="Tier 3">Tier 3</option>
                      </select>
                    </div>

                    <div>
                      <select
                        value={sortBy} onChange={e => setSortBy(e.target.value)}
                        className="px-2.5 py-1.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-lg text-[10px] text-[var(--color-text-primary)] cursor-pointer focus:outline-none"
                      >
                        <option value="created_at">Date Researched</option>
                        <option value="company_name">Company Name</option>
                        <option value="tier">Tier</option>
                        <option value="status">Status</option>
                      </select>
                    </div>

                    <button 
                      onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                      className="p-1.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-lg text-[10px] text-[var(--color-text-primary)] font-bold transition hover:bg-white/5 cursor-pointer"
                    >
                      {sortOrder === 'asc' ? 'ASC' : 'DESC'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Company research grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paginatedResearches.map(c => {
                  const companyContacts = contactsList.filter(con => con.company_research_id === c.id && con.status === 'Active');
                  const latestAudit = allCompanyAudits.find(a => a.company_research_id === c.id);
                  return (
                    <div 
                      key={c.id} 
                      onClick={() => { setSelectedResearch(c); setActiveDetailTab('profile'); }}
                      className={`p-5 bg-[var(--card)]/90 border rounded-2xl text-left space-y-4 cursor-pointer hover:border-purple-500/40 transition flex flex-col justify-between ${selectedResearch?.id === c.id ? 'border-purple-500 ring-1 ring-purple-500/20' : 'border-[var(--border)]'}`}
                    >
                      <div className="space-y-2">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className={`px-2 py-0.5 rounded border font-mono font-bold text-[9px] ${getTierBadge(c.tier)}`}>
                              {c.tier}
                            </span>
                            <h4 className="font-display font-black text-sm text-[var(--color-text-primary)] mt-1.5">{c.company_name}</h4>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${getStatusStyle(c.status)}`}>
                            {c.status}
                          </span>
                        </div>

                        <div className="text-[11px] font-mono text-[var(--color-text-secondary)] space-y-1">
                          <span className="flex items-center gap-1"><Globe className="w-3 h-3 text-purple-400" /> {c.website}</span>
                          <span className="flex items-center gap-1"><Users className="w-3 h-3 text-purple-400" /> {companyContacts.length} Decision Makers logged</span>
                          {latestAudit && (
                            <span className="flex items-center gap-1 text-green-400 font-bold">
                              <CheckCircle className="w-3 h-3" /> Audit: {latestAudit.score}% (V{latestAudit.version})
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Quick Actions (Module 7 Specs) */}
                      <div className="pt-3 border-t border-white/5 flex flex-wrap gap-1" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => { setSelectedResearch(c); setActiveDetailTab('decision-makers'); }}
                          className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 font-bold text-[9px]"
                        >
                          + Add Contact
                        </button>
                        <button
                          onClick={() => handleRunCompanyAudit(c)}
                          className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 font-bold text-[9px]"
                        >
                          Run Audit
                        </button>
                        <button
                          onClick={() => { setSelectedResearch(c); setActiveDetailTab('outreach'); }}
                          className="px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-500 font-bold text-[9px]"
                        >
                          Outreach
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(c.id, 'Archived')}
                          className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 font-bold text-[9px]"
                        >
                          Archive
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>

              {/* COMPANY DETAILS PANEL DRAWERS */}
              {/* COMPANY DETAILS PANEL DRAWERS */}
              <CompanyProfileDrawer 
                selectedResearch={selectedResearch} setSelectedResearch={setSelectedResearch}
                activeDetailTab={activeDetailTab} setActiveDetailTab={setActiveDetailTab}
                researchAudits={researchAudits} selectedResearchAudit={selectedResearchAudit} handleRunCompanyAudit={handleRunCompanyAudit}
                contactsList={contactsList} setContactsList={setContactsList}
                contactName={contactName} setContactName={setContactName}
                contactDesignation={contactDesignation} setContactDesignation={setContactDesignation}
                contactEmail={contactEmail} setContactEmail={setContactEmail}
                contactPhone={contactPhone} setContactPhone={setContactPhone}
                contactLinkedin={contactLinkedin} setContactLinkedin={setContactLinkedin}
                contactComm={contactComm} setContactComm={setContactComm}
                contactNotes={contactNotes} setContactNotes={setContactNotes}
                handleSaveContact={handleSaveContact} handleArchiveContact={handleArchiveContact} handleUpdateLinkedinStage={handleUpdateLinkedinStage}
                communicationsList={communicationsList} setCommunicationsList={setCommunicationsList}
                commType={commType} setCommType={setCommType}
                commSummary={commSummary} setCommSummary={setCommSummary}
                commOutcome={commOutcome} setCommOutcome={setCommOutcome}
                commNextAction={commNextAction} setCommNextAction={setCommNextAction}
                selectedContactForLog={selectedContactForLog} setSelectedContactForLog={setSelectedContactForLog}
                handleSaveCommunicationLog={handleSaveCommunicationLog}
                meetingsList={meetingsList} setMeetingsList={setMeetingsList}
                meetingDate={meetingDate} setMeetingDate={setMeetingDate}
                meetingType={meetingType} setMeetingType={setMeetingType}
                meetingAttendees={meetingAttendees} setMeetingAttendees={setMeetingAttendees}
                meetingSummary={meetingSummary} setMeetingSummary={setMeetingSummary}
                meetingPainPoints={meetingPainPoints} setMeetingPainPoints={setMeetingPainPoints}
                meetingBudget={meetingBudget} setMeetingBudget={setMeetingBudget}
                meetingReqs={meetingReqs} setMeetingReqs={setMeetingReqs}
                meetingTimeline={meetingTimeline} setMeetingTimeline={setMeetingTimeline}
                meetingNextSteps={meetingNextSteps} setMeetingNextSteps={setMeetingNextSteps}
                meetingOutcome={meetingOutcome} setMeetingOutcome={setMeetingOutcome}
                selectedContactForMeeting={selectedContactForMeeting} setSelectedContactForMeeting={setSelectedContactForMeeting}
                handleSaveMeeting={handleSaveMeeting}
                documentsList={documentsList} setDocumentsList={setDocumentsList}
                setSelectedDocument={setSelectedDocument}
                isGeneratingDoc={false}
                isResearchAuditing={isResearchAuditing} researchAuditProgress={researchAuditProgress}
              />
  

            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 3: FOLLOW-UP PLANNER (Module 4) ───────────────────── */}
      {activeModuleTab === 'followup-planner' && (
        <div className="space-y-8 animate-fade-in">
          
          <div className="p-6 bg-[var(--card)]/90 border border-[var(--border)] rounded-3xl space-y-4">
            <div>
              <h4 className="font-display font-black text-sm text-[var(--color-text-primary)]">Schedule Outreach Follow-up</h4>
              <p className="text-xs text-[var(--color-text-secondary)]">Set exact task reminders linked to researched targets and decision makers.</p>
            </div>

            <form onSubmit={handleSaveFollowup} className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-semibold text-[var(--color-text-secondary)]">
              <div className="space-y-1">
                <label className="text-[9px] uppercase tracking-wider text-white">Target Company *</label>
                <select
                  value={selectedCompanyForFollowup} onChange={e => {
                    setSelectedCompanyForFollowup(e.target.value);
                    setSelectedContactForFollowup('');
                  }}
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white cursor-pointer"
                  required
                >
                  <option value="">Select Company</option>
                  {researches.filter(c => c.status !== 'Archived').map(c => (
                    <option key={c.id} value={c.id}>{c.company_name}</option>
                  ))}
                </select>
              </div>

              {selectedCompanyForFollowup && (
                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-wider text-white">Contact Person</label>
                  <select
                    value={selectedContactForFollowup} onChange={e => setSelectedContactForFollowup(e.target.value)}
                    className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white cursor-pointer"
                  >
                    <option value="">General Office</option>
                    {contactsList.filter(con => con.company_research_id === parseInt(selectedCompanyForFollowup) && con.status === 'Active').map(con => (
                      <option key={con.id} value={con.id}>{con.full_name} ({con.designation})</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[9px] uppercase tracking-wider text-white">Remind Date *</label>
                <input
                  type="date" required
                  value={followupDate} onChange={e => setFollowupDate(e.target.value)}
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase tracking-wider text-white">Priority Level</label>
                <select
                  value={followupPriority} onChange={e => setFollowupPriority(e.target.value as any)}
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white cursor-pointer"
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>
              </div>

              <div className="md:col-span-3 space-y-1">
                <label className="text-[9px] uppercase tracking-wider text-white">Follow-up Notes</label>
                <input
                  type="text" placeholder="Remind detail (e.g. Ask for feedback on SSL audit report)..."
                  value={followupNotes} onChange={e => setFollowupNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-xl text-white focus:outline-none"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-bold cursor-pointer transition text-[11px]"
                >
                  + Schedule Reminder
                </button>
              </div>
            </form>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            <div className="p-6 bg-[var(--card)]/90 border border-[var(--border)] rounded-3xl space-y-4">
              <h5 className="font-display font-black text-xs text-red-400 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Overdue sequences ({followupsOverdue.length})
              </h5>

              <div className="space-y-3">
                {followupsOverdue.map(f => {
                  const comp = researches.find(r => r.id === f.company_research_id);
                  const contact = contactsList.find(c => c.id === f.contact_id);
                  return (
                    <div key={f.id} className="p-3 bg-red-500/5 border border-red-500/10 rounded-xl flex justify-between items-center text-xs">
                      <div className="text-left space-y-0.5">
                        <span className="font-bold text-white block">{comp?.company_name}</span>
                        <span className="text-[10px] text-[var(--color-text-secondary)] font-mono block">Date Due: {f.followup_date} • Contact: {contact?.full_name || 'General Office'}</span>
                        {f.notes && <span className="text-[10px] text-white/60 block font-medium">Notes: {f.notes}</span>}
                      </div>
                      <button
                        onClick={() => handleToggleFollowupComplete(f.id, f.status)}
                        className="px-2.5 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-bold rounded text-[9px] cursor-pointer"
                      >
                        Resolve
                      </button>
                    </div>
                  );
                })}
                {followupsOverdue.length === 0 && (
                  <p className="text-center py-6 text-xs text-[var(--color-text-secondary)] italic">Zero overdue items.</p>
                )}
              </div>
            </div>

            <div className="p-6 bg-[var(--card)]/90 border border-[var(--border)] rounded-3xl space-y-4">
              <h5 className="font-display font-black text-xs text-blue-400 flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> Upcoming outreach planner
              </h5>

              <div className="space-y-3">
                {incompleteFollowups.filter(f => !followupsOverdue.some(o => o.id === f.id)).map(f => {
                  const comp = researches.find(r => r.id === f.company_research_id);
                  const contact = contactsList.find(c => c.id === f.contact_id);
                  return (
                    <div key={f.id} className="p-3 bg-white/5 border border-white/10 rounded-xl flex justify-between items-center text-xs">
                      <div className="text-left space-y-0.5">
                        <span className="font-bold text-white block">{comp?.company_name}</span>
                        <span className="text-[10px] text-[var(--color-text-secondary)] font-mono block">Remind Date: {f.followup_date} • Contact: {contact?.full_name || 'General Office'}</span>
                        {f.notes && <span className="text-[10px] text-white/60 block font-medium">Notes: {f.notes}</span>}
                      </div>
                      <button
                        onClick={() => handleToggleFollowupComplete(f.id, f.status)}
                        className="px-2.5 py-1 bg-green-500/10 hover:bg-green-500/20 text-green-400 font-bold rounded text-[9px] cursor-pointer"
                      >
                        Complete
                      </button>
                    </div>
                  );
                })}
                {incompleteFollowups.filter(f => !followupsOverdue.some(o => o.id === f.id)).length === 0 && (
                  <p className="text-center py-6 text-xs text-[var(--color-text-secondary)] italic">No upcoming reminders scheduled.</p>
                )}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ─── TAB 4: REUSABLE DOCUMENT ENGINE WORKSPACE (Proposal, SOW, Quotation, Contracts) ─── */}
      {activeModuleTab === 'documents' && (
        <div className="space-y-8 animate-fade-in">
          
          {/* Document Engine KPI Dashboard */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-5 bg-[var(--card)]/90 border border-[var(--border)] rounded-2xl text-left">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)] block">Total Sales Docs</span>
              <span className="text-2xl font-display font-black text-white block mt-1">{totalDocs}</span>
              <span className="text-[9px] text-[var(--color-text-secondary)]">Drafts: {docDraft}</span>
            </div>
            <div className="p-5 bg-[var(--card)]/90 border border-[var(--border)] rounded-2xl text-left">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)] block">Shared Docs</span>
              <span className="text-2xl font-display font-black text-purple-400 block mt-1">{docShared}</span>
              <span className="text-[9px] text-[var(--color-text-secondary)]">Awaiting responses</span>
            </div>
            <div className="p-5 bg-[var(--card)]/90 border border-[var(--border)] rounded-2xl text-left">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)] block">Accepted Agreements</span>
              <span className="text-2xl font-display font-black text-green-400 block mt-1">{docAccepted}</span>
              <span className="text-[9px] text-[var(--color-text-secondary)]">Conversions: {docAccepted} won</span>
            </div>
            <div className="p-5 bg-[var(--card)]/90 border border-[var(--border)] rounded-2xl text-left">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)] block">Avg Deal Size</span>
              <span className="text-2xl font-display font-black text-[#8b5cf6] block mt-1">${avgDocValue.toLocaleString()}</span>
              <span className="text-[9px] text-[var(--color-text-secondary)]">Acceptance rate: {docAcceptanceRate}%</span>
            </div>
            <div className="p-5 bg-[var(--card)]/90 border border-[var(--border)] rounded-2xl text-left col-span-2 lg:col-span-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)] block">Rejected Deals</span>
              <span className="text-2xl font-display font-black text-red-400 block mt-1">{docRejected}</span>
              <span className="text-[9px] text-[var(--color-text-secondary)]">Losses cataloged</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left: Document Creator Panel */}
            <div className="lg:col-span-4 p-6 bg-[var(--card)]/90 border border-[var(--border)] rounded-3xl space-y-4">
              <div>
                <h4 className="font-display font-black text-sm text-[var(--color-text-primary)]">Document Intake Form</h4>
                <p className="text-xs text-[var(--color-text-secondary)]">Generate Proposals, Quotations, SOWs, Invoices, Capability Statements, or Profiles.</p>
              </div>

              <form onSubmit={handleCreateDocument} className="space-y-4 text-xs font-semibold text-[var(--color-text-secondary)]">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-wider text-white">Target Company *</label>
                  <select
                    value={selectedCompanyForDoc} onChange={e => setSelectedCompanyForDoc(e.target.value)}
                    className="w-full px-3 py-2.5 bg-black/20 border border-white/10 rounded-xl text-white cursor-pointer"
                    required
                  >
                    <option value="">Select Company</option>
                    {researches.filter(c => c.status !== 'Archived').map(c => (
                      <option key={c.id} value={c.id}>{c.company_name} ({c.status})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-wider text-white">Document Type *</label>
                  <select
                    value={selectedDocTypeForCreation} onChange={e => setSelectedDocTypeForCreation(e.target.value as any)}
                    className="w-full px-3 py-2.5 bg-black/20 border border-white/10 rounded-xl text-white cursor-pointer"
                    required
                  >
                    <option value="Proposal">Proposal</option>
                    <option value="Quotation">Quotation</option>
                    <option value="SOW">Statement of Work (SOW)</option>
                    <option value="Contract">Contract Agreement</option>
                    <option value="Invoice">Invoice Worksheet</option>
                    <option value="Capability Statement">Capability Statement</option>
                    <option value="Company Profile">Company Profile</option>
                  </select>
                </div>

                {/* Scope selector not needed for Invoice/Profile types */}
                {selectedDocTypeForCreation !== 'Invoice' && selectedDocTypeForCreation !== 'Capability Statement' && selectedDocTypeForCreation !== 'Company Profile' && (
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-wider text-white">Template Scope *</label>
                    <select
                      value={docTemplateType} onChange={e => setDocTemplateType(e.target.value)}
                      className="w-full px-3 py-2.5 bg-black/20 border border-white/10 rounded-xl text-white cursor-pointer"
                      required
                    >
                      <option value="Corporate Website">Corporate Rebuild</option>
                      <option value="Web Application">Modern Web App</option>
                      <option value="ERP">Enterprise ERP Platform</option>
                      <option value="AI Automation">AI Workflow Automation</option>
                      <option value="SEO">Technical SEO Audit</option>
                    </select>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-wider text-white">Estimate Document Value ($USD) *</label>
                  <input
                    type="number" required placeholder="e.g. 5000"
                    value={docValueInput} onChange={e => setDocValueInput(e.target.value)}
                    className="w-full px-3 py-2.5 bg-black/20 border border-white/10 rounded-xl text-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#8b5cf6] text-white font-black uppercase tracking-widest cursor-pointer shadow-md text-[10px]"
                >
                  Create Document
                </button>
              </form>
            </div>

            {/* Right: Documents List */}
            <div className="lg:col-span-8 space-y-6">
              <div className="p-6 bg-[var(--card)]/90 border border-[var(--border)] rounded-3xl space-y-4">
                <h4 className="font-display font-black text-sm text-[var(--color-text-primary)]">Document Archives</h4>
                
                {documentsList.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/5 text-[var(--color-text-secondary)] font-mono text-[9px] uppercase">
                          <th className="py-2.5">Doc #</th>
                          <th>Company</th>
                          <th>Type</th>
                          <th>Version</th>
                          <th>Value</th>
                          <th>Status</th>
                          <th className="text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {documentsList.map(d => {
                          const comp = researches.find(r => r.id === d.company_research_id);
                          return (
                            <tr 
                              key={d.id} 
                              onClick={() => setSelectedDocument(d)}
                              className={`border-b border-white/5 hover:bg-white/5 cursor-pointer transition ${selectedDocument?.id === d.id ? 'bg-purple-500/5' : ''}`}
                            >
                              <td className="py-3 font-bold font-mono text-white">{d.document_number}</td>
                              <td>{comp?.company_name || 'General Office'}</td>
                              <td className="font-semibold text-purple-400">{d.document_type}</td>
                              <td><span className="px-1.5 py-0.5 rounded bg-white/5 text-white font-mono text-[10px]">V{d.version}</span></td>
                              <td className="font-mono text-green-400">${Number(d.document_value).toLocaleString()}</td>
                              <td><span className={`px-2 py-0.5 rounded text-[9px] font-bold ${getDocStatusStyle(d.status)}`}>{d.status}</span></td>
                              <td className="text-right" onClick={e => e.stopPropagation()}>
                                <div className="flex justify-end gap-1.5">
                                  <button
                                    onClick={() => handleDuplicateDocument(d)}
                                    className="p-1 hover:bg-white/10 rounded text-blue-400 cursor-pointer"
                                    title="Duplicate (New Version)"
                                  >
                                    <DuplicateIcon className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteDocument(d.id)}
                                    className="p-1 hover:bg-white/10 rounded text-red-400 cursor-pointer"
                                    title="Delete Version"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-center py-10 text-xs text-[var(--color-text-secondary)] italic">No sales documents generated yet.</p>
                )}
              </div>

              {/* DYNAMIC DOCUMENT BUILDER DRAWER */}
              <DocumentGeneratorDrawer 
                selectedDocument={selectedDocument}
                setSelectedDocument={setSelectedDocument}
                selectedResearch={selectedResearch}
                editDocValue={editDocValue} setEditDocValue={setEditDocValue}
                editDocStatus={editDocStatus} setEditDocStatus={setEditDocStatus}
                editDocNotes={editDocNotes} setEditDocNotes={setEditDocNotes}
                editSecSummary={editSecSummary} setEditSecSummary={setEditSecSummary}
                editSecChallenges={editSecChallenges} setEditSecChallenges={setEditSecChallenges}
                editSecObjectives={editSecObjectives} setEditSecObjectives={setEditSecObjectives}
                editSecSolution={editSecSolution} setEditSecSolution={setEditSecSolution}
                editSecScope={editSecScope} setEditSecScope={setEditSecScope}
                editSecModules={editSecModules} setEditSecModules={setEditSecModules}
                editSecDeliverables={editSecDeliverables} setEditSecDeliverables={setEditSecDeliverables}
                editSecTechStack={editSecTechStack} setEditSecTechStack={setEditSecTechStack}
                editSecTimeline={editSecTimeline} setEditSecTimeline={setEditSecTimeline}
                editSecMilestones={editSecMilestones} setEditSecMilestones={setEditSecMilestones}
                editSecSupport={editSecSupport} setEditSecSupport={setEditSecSupport}
                editSecMaintenance={editSecMaintenance} setEditSecMaintenance={setEditSecMaintenance}
                editSecAssumptions={editSecAssumptions} setEditSecAssumptions={setEditSecAssumptions}
                editSecExclusions={editSecExclusions} setEditSecExclusions={setEditSecExclusions}
                editSecWhyWebFarm={editSecWhyWebFarm} setEditSecWhyWebFarm={setEditSecWhyWebFarm}
                editSecNextSteps={editSecNextSteps} setEditSecNextSteps={setEditSecNextSteps}
                editInvBillTo={editInvBillTo} setEditInvBillTo={setEditInvBillTo}
                editInvDate={editInvDate} setEditInvDate={setEditInvDate}
                editInvTerms={editInvTerms} setEditInvTerms={setEditInvTerms}
                editInvLineItems={editInvLineItems} setEditInvLineItems={setEditInvLineItems}
                editInvNotes={editInvNotes} setEditInvNotes={setEditInvNotes}
                editQuotValid={editQuotValid} setEditQuotValid={setEditQuotValid}
                editQuotScope={editQuotScope} setEditQuotScope={setEditQuotScope}
                editQuotBreakdown={editQuotBreakdown} setEditQuotBreakdown={setEditQuotBreakdown}
                editQuotNotes={editQuotNotes} setEditQuotNotes={setEditQuotNotes}
                editCapCompetencies={editCapCompetencies} setEditCapCompetencies={setEditCapCompetencies}
                editCapPerformance={editCapPerformance} setEditCapPerformance={setEditCapPerformance}
                editCapDifferentiators={editCapDifferentiators} setEditCapDifferentiators={setEditCapDifferentiators}
                editProfMission={editProfMission} setEditProfMission={setEditProfMission}
                editProfStory={editProfStory} setEditProfStory={setEditProfStory}
                editProfMilestones={editProfMilestones} setEditProfMilestones={setEditProfMilestones}
                handleDownloadDoc={handleDownloadDoc}
                handleUpdateDocumentContent={handleUpdateDocumentContent}
                generateDocumentContext={generateDocumentContext}
                researches={researches}
                isGeneratingDoc={false}
              />
  

            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 5: UNLINKED AUDITS ENGINE (MAINTAINED) ─────────────── */}
      {activeModuleTab === 'audit-engine' && (
        <div className="space-y-6 animate-fade-in">
          
          <div className="p-6 bg-[var(--card)]/90 border border-[var(--border)] rounded-3xl space-y-4">
            <div>
              <h4 className="font-display font-black text-sm text-[var(--color-text-primary)]">Launch Website Audit Crawler</h4>
              <p className="text-xs text-[var(--color-text-secondary)]">Run automated diagnostics for branding, UX layout, SEO syntax, and HTTPS certificate parameters.</p>
            </div>

            {isAuditingUnlinked ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs font-mono font-bold text-[var(--color-text-primary)]">
                  <span>SCANNING TARGET DOMAIN...</span>
                  <span>{auditProgressUnlinked}%</span>
                </div>
                <div className="w-full h-3.5 bg-white/5 border border-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#2563eb] to-[#8b5cf6] transition-all duration-300"
                    style={{ width: `${auditProgressUnlinked}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex gap-2 max-w-xl">
                <input
                  type="text"
                  placeholder="Enter target domain URL (e.g. acme.com)"
                  id="target_audit_domain_unlinked"
                  className="flex-1 px-4 py-2.5 bg-[var(--input)]/45 border border-[var(--border)] rounded-xl text-xs focus:outline-none focus:border-[#2563eb] text-[var(--color-text-primary)] font-semibold"
                />
                <button
                  onClick={() => {
                    const val = (document.getElementById('target_audit_domain_unlinked') as HTMLInputElement)?.value;
                    if (val) handleRunUnlinkedAudit(val);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#8b5cf6] text-white text-xs font-black uppercase tracking-wider hover:opacity-95 transition flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <Cpu className="w-4 h-4" /> Run Crawler
                </button>
              </div>
            )}
          </div>

          {selectedUnlinkedAudit ? (() => {
            const scores = parseJsonField(selectedUnlinkedAudit.scores);
            const recs = parseJsonField(selectedUnlinkedAudit.ai_recommendations);

            return (
              <div className="space-y-8">
                
                <div className="flex flex-wrap justify-between items-center gap-4 p-4 bg-[var(--card)]/90 border border-[var(--border)] rounded-2xl">
                  <div className="flex items-center gap-3 text-left">
                    <div className="w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-mono font-black text-xs border-2 border-purple-500 text-purple-400">
                      <span>{selectedUnlinkedAudit.health_score}</span>
                    </div>
                    <div>
                      <h3 className="font-display font-black text-sm text-[var(--color-text-primary)]">{selectedUnlinkedAudit.website_url}</h3>
                      <p className="text-[10px] text-[var(--color-text-secondary)] font-mono">Date Crawled: {new Date(selectedUnlinkedAudit.created_at).toLocaleString()}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-[var(--color-text-primary)] text-xs font-bold transition flex items-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" /> Download PDF Report
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-1 p-6 bg-[var(--card)]/90 border border-[var(--border)] rounded-3xl flex flex-col items-center justify-center text-center space-y-4">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">Overall Health Score</h4>
                    <div className="pt-4 border-t border-[var(--border)] w-full flex flex-col items-center">
                      <span className="text-3xl font-display font-black text-[var(--color-text-primary)] font-mono">{selectedUnlinkedAudit.health_score}%</span>
                    </div>
                  </div>

                  <div className="md:col-span-2 p-6 bg-[var(--card)]/90 border border-[var(--border)] rounded-3xl space-y-4 flex flex-col justify-between text-left">
                    <div className="space-y-2">
                      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#8b5cf6]">
                        AI recommendation Insights
                      </h4>
                      <p className="text-xs md:text-sm leading-relaxed text-[var(--color-text-secondary)]/95 font-medium whitespace-pre-wrap">
                        {selectedUnlinkedAudit.ai_summary}
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            );
          })() : null}

        </div>
      )}

    </div>
  );
}
