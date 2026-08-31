export interface IOutreachCampaign {
  id: string;
  templateId: string;
  status: 'Draft' | 'Scheduled' | 'Active' | 'Completed';
}

export interface IOutreachEngine {
  personalizeTemplate(templateId: string, leadId: string): Promise<string>;
  scheduleDispatch(campaignId: string, leadId: string, timestamp: string): Promise<boolean>;
  sendNow(campaignId: string, leadId: string): Promise<boolean>;
  trackEngagement(messageId: string): Promise<any>;
}
