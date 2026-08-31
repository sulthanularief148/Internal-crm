import { LeadRepository, LeadInsertData, LeadUpdateData } from '../repositories/LeadRepository';
import { sendLeadAlert, sendCustomerConfirmation } from '@/lib/mail';
import { AIPersonalizationEngine } from '@/modules/growth/ai/engines/AIPersonalizationEngine';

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
   * Runs AI enhancements and sends notification emails.
   */
  static async processNewInquiry(tenantId: number, data: LeadInsertData) {
    const result = await LeadRepository.createLead(tenantId, data);
    
    // Asynchronous Side Effects
    // 1. Generate AI personalization draft asynchronously (don't block response)
    if (result.success && result.lead_id) {
      try {
        await AIPersonalizationEngine.generateIntroEmail(tenantId, Number(result.lead_id), data);
      } catch (aiErr) {
        console.warn("AI intro generation failed (non-blocking)");
      }
      
      // 2. Dispatch Emails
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

      await sendCustomerConfirmation({
        lead_id: result.lead_id,
        name: data.name || '',
        email: data.email || '',
        service_required: data.service_required || ''
      });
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
