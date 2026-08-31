export interface Lead {
  id: number;
  lead_id: string;
  name: string;
  company_name?: string;
  job_title?: string;
  email: string;
  phone?: string;
  country_code?: string;
  country?: string;
  state?: string;
  city?: string;
  service_required: string;
  industry?: string;
  company_size?: string;
  description: string;
  required_features?: string;
  existing_website?: string;
  preferred_technology?: string;
  preferred_timeline?: string;
  contact_preference?: string;
  budget: string;
  document_url?: string;
  images_url?: string;
  wireframes_url?: string;
  status: string;
  priority: string;
  assigned_executive: string;
  internal_notes?: string;
  reminders?: string;
  activity_history?: string;
  user_country?: string;
  browser?: string;
  device?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  referral_source?: string;
  ip_address?: string;
  created_at: string;
}

export interface Subscriber {
  id: number;
  subscriber_id: string;
  name: string;
  email: string;
  gdpr_consent: number;
  double_opt_in: number;
  status: string;
  created_at: string;
}

export interface SecurityEvent {
  timestamp: string;
  type: string;
  details: string;
}

export interface User {
  username: string;
  name: string;
  role: string;
  hash: string;
}

export interface DeveloperTask {
  id: string;
  leadId: string;
  leadName: string;
  title: string;
  description: string;
  status: 'Pending' | 'WIP' | 'Completed';
  developerUsername: string;
  createdAt: string;
  updatedAt: string;
}
