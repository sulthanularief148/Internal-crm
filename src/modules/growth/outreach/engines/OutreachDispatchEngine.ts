import { IEmailProvider } from '../../delivery/interfaces/IEmailProvider';
import { IWhatsAppProvider } from '../../whatsapp/interfaces/IWhatsAppProvider';
import { AIPersonalizationEngine } from '../../ai/engines/AIPersonalizationEngine';
import { getPool } from '../../../../lib/db';

export class OutreachDispatchEngine {
  constructor(
    private emailProvider: IEmailProvider,
    private whatsappProvider: IWhatsAppProvider,
    private aiEngine: AIPersonalizationEngine
  ) {}

  public async executeCampaign(campaignId: number): Promise<{ success: boolean; dispatched: number; errors: any[] }> {
    const pool = await getPool();
    if (!pool) return { success: false, dispatched: 0, errors: ['Database pool unavailable'] };

    let dispatchedCount = 0;
    const errors: any[] = [];

    try {
      // 1. Fetch pending steps for this campaign that are due
      // Note: Simplified logic for execution
      const [steps] = await pool.execute(
        `SELECT s.id, s.action_type as type, s.payload as template_id, a.contact_id, a.status, s.sequence_id
         FROM growth_outreach_steps s 
         JOIN growth_outreach_sequences seq ON s.sequence_id = seq.id
         JOIN growth_outreach_assignments a ON s.sequence_id = a.sequence_id
         WHERE seq.campaign_id = ? AND a.status = 'Pending' LIMIT 100`, 
         [campaignId]
      ) as [any[], any];

      for (const step of steps) {
        try {
          // INTERCEPT: Draft AI Personalization
          // We assume companyId = contact_id for this simplified B2B model
          const aiIntro = await this.aiEngine.draftPersonalizedIntro(step.contact_id, step.contact_id, step.template_id);
          
          if (step.type === 'EMAIL') {
            const body = aiIntro + "\n\nCampaign " + campaignId + " Template " + step.template_id + " for Contact " + step.contact_id;
            const emailId = "contact_" + step.contact_id + "@example.com";
            const sent = await this.emailProvider.sendEmail(emailId, 'Outreach Update', body);
            
            if (sent) {
              await pool.execute(
                "INSERT INTO growth_delivery_emails (uuid, campaign_id, contact_id, provider, status, subject, body, sent_at) VALUES (UUID(), ?, ?, ?, ?, ?, ?, NOW())",
                [campaignId, step.contact_id, 'SMTP', 'SENT', 'Outreach Update', body]
              );
              dispatchedCount++;
            }
          } 
          else if (step.type === 'WHATSAPP') {
            const body = aiIntro + "\nWhatsApp Message for Campaign " + campaignId + " Template " + step.template_id;
            const phoneStr = "+100000" + step.contact_id;
            const sent = await this.whatsappProvider.sendMessage(phoneStr, body);
            
            if (sent) {
              await pool.execute(
                "INSERT INTO growth_whatsapp_messages (uuid, campaign_id, contact_id, provider, status, message_body, template_id, sent_at) VALUES (UUID(), ?, ?, ?, ?, ?, ?, NOW())",
                [campaignId, step.contact_id, 'TWILIO', 'SENT', body, step.template_id]
              );
              dispatchedCount++;
            }
          }
          
          // Mark step as executed
          await pool.execute("UPDATE growth_outreach_assignments SET status = 'Executed' WHERE contact_id = ? AND sequence_id = ?", [step.contact_id, step.sequence_id || 0]);
        } catch (e: any) {
          errors.push({ stepId: step.id, error: e.message });
        }
      }

      return { success: errors.length === 0, dispatched: dispatchedCount, errors };
    } catch (err: any) {
      console.error('Dispatch Engine Error:', err);
      return { success: false, dispatched: dispatchedCount, errors: [err.message] };
    }
  }
}
