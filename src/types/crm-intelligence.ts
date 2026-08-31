export interface CompanyResearch {
  id: number;
  company_name: string;
  website: string;
  industry: string;
  tier: 'Tier 1' | 'Tier 2' | 'Tier 3';
  country: string;
  state: string;
  city: string;
  company_size: string;
  phone: string;
  email: string;
  linkedin_company: string;
  notes: string;
  status: 'Researching' | 'Ready for Audit' | 'Audited' | 'Contacted' | 'Archived';
  created_at: string;
  updated_at: string;
}

export interface CompanyAudit {
  id: number;
  company_research_id: number;
  version: number;
  audit_date: string;
  score: number;
  branding: number;
  ux: number;
  seo: number;
  performance: number;
  business: number;
  security: number;
  technical: number;
  summary: string;
  recommendations: string; // JSON String
  pdf_path: string;
  screenshot_path_desktop: string;
  screenshot_path_mobile: string;
  created_at: string;
}

export interface CompanyContact {
  id: number;
  company_research_id: number;
  full_name: string;
  designation: string;
  email: string;
  phone: string;
  linkedin_url: string;
  notes: string;
  pref_comm: 'LinkedIn' | 'Email' | 'WhatsApp' | 'Phone';
  linkedin_stage: 'Connection Request' | 'Accepted' | 'Message Sent' | 'Reply Received' | 'Follow-up 1' | 'Follow-up 2' | 'Meeting Requested' | 'Meeting Scheduled' | 'Proposal Shared' | 'Closed';
  status: 'Active' | 'Archived';
  created_at: string;
  updated_at: string;
}

export interface CommunicationLog {
  id: number;
  contact_id: number;
  activity_date: string;
  activity_type: 'LinkedIn' | 'Email' | 'WhatsApp' | 'Phone Call' | 'Video Meeting' | 'In-Person Meeting' | 'Internal Note';
  summary: string;
  outcome: string;
  next_action: string;
  created_by: string;
  created_at: string;
}

export interface Followup {
  id: number;
  company_research_id: number;
  contact_id: number | null;
  followup_date: string;
  priority: 'Low' | 'Medium' | 'High';
  notes: string;
  status: 'Upcoming' | 'Completed' | 'Overdue';
  created_at: string;
  updated_at: string;
}

export interface MeetingNotes {
  id: number;
  company_research_id: number;
  contact_id: number | null;
  meeting_date: string;
  meeting_type: string;
  attendees: string;
  summary: string;
  requirements: string;
  pain_points: string;
  budget_notes: string;
  timeline: string;
  next_steps: string;
  outcome: string;
  created_at: string;
}

export interface CompanyDocument {
  id: number;
  company_research_id: number;
  document_type: 'Proposal' | 'Quotation' | 'SOW' | 'Contract' | 'Invoice' | 'Capability Statement' | 'Company Profile';
  document_number: string;
  version: number;
  status: 'Draft' | 'Internal Review' | 'Ready' | 'Shared' | 'Accepted' | 'Rejected' | 'Expired';
  document_value: number;
  content_json: string;
  pdf_path: string | null;
  notes: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}
