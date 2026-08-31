import {
  insertLead,
  fetchLeadsList,
  updateLead as dbUpdateLead,
  deleteLeadById,
} from '@/lib/db';

export interface LeadInsertData {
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
}

export interface LeadUpdateData {
  status?: string;
  priority?: string;
  assigned_executive?: string;
  internal_notes?: string;
  reminders?: string;
  activity_history?: string;
}

export class LeadRepository {
  static async fetchLeads(tenantId: number, limit = 500) {
    const rows = await fetchLeadsList(tenantId);
    return Array.isArray(rows) ? rows.slice(0, limit) : rows;
  }

  static async createLead(tenantId: number, data: LeadInsertData) {
    return insertLead(tenantId, data);
  }

  static async updateLead(tenantId: number, id: number, updates: LeadUpdateData) {
    return dbUpdateLead(tenantId, id, updates);
  }

  static async deleteLead(tenantId: number, id: number) {
    return deleteLeadById(tenantId, id);
  }
}
