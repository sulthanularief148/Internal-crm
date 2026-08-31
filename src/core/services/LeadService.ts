import { LeadRepository, LeadInsertData, LeadUpdateData } from '../repositories/LeadRepository';
import { sendLeadAlert, sendCustomerConfirmation } from '@/lib/mail';

export class LeadService {
  /**
   * Fetch leads list for a tenant.
   */
  static async getLeads(tenantId: number) {
    // We can inject caching layers or business rules here
    return await LeadRepository.fetchLeads(tenantId, 500); // Enforcing a limit
  }

  /**
   * Process a new lead inquiry.
   * Persists the lead, then sends notification emails.
   */
  static async processNewInquiry(tenantId: number, data: LeadInsertData) {
    const result = await LeadRepository.createLead(tenantId, data);

    if (result.success && result.lead_id) {
      // Notification email is best-effort: the lead is already persisted, so an
      // SMTP outage must not fail the request and lose the inquiry from the
      // website. Each send is isolated so one failure cannot suppress the other.
      try {
        await sendLeadAlert({
          lead_id: result.lead_id,
          name: data.name || '',
          company_name: data.company_name || '',
          email: data.email || '',
          phone: data.phone || '',
          country: data.country || '',
          service_required: data.service_required || '',
          budget: data.budget || '',
          description: data.description || ''
        });
      } catch (err) {
        console.error(`Lead alert email failed for lead ${result.lead_id}:`, err);
      }

      try {
        await sendCustomerConfirmation({
          lead_id: result.lead_id,
          name: data.name || '',
          email: data.email || '',
          service_required: data.service_required || ''
        });
      } catch (err) {
        console.error(`Customer confirmation email failed for lead ${result.lead_id}:`, err);
      }
    }

    return result;
  }

  /**
   * Update an existing lead's status/properties.
   */
  static async updateLead(tenantId: number, id: number, updates: LeadUpdateData) {
    // Validate state transitions or authorization rules here if needed
    return await LeadRepository.updateLead(tenantId, id, updates);
  }

  /**
   * Delete a lead.
   */
  static async deleteLead(tenantId: number, id: number) {
    return await LeadRepository.deleteLead(tenantId, id);
  }
}
