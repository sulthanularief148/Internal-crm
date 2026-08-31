// BusinessOS AI Providers
// Per Sprint 1 mandates, these are Interfaces ONLY to prepare for future integration.

export interface CommercialRecommendationProvider {
    /**
     * Evaluates a company's intelligence data and recommends packages/services.
     */
    evaluateCompany(companyId: string, websiteData: any, intelligenceData: any): Promise<RecommendationResult[]>;
}

export interface RecommendationResult {
    serviceId: string;
    confidenceScore: number;
    reasoning: string;
}

export interface MeetingSummaryProvider {
    /**
     * Ingests a meeting transcript and outputs structural Meeting Notes.
     */
    summarizeTranscript(transcriptText: string): Promise<MeetingSummary>;
}

export interface MeetingSummary {
    painPoints: string[];
    budgetEstimate: string;
    decisionMakersIdentified: string[];
    actionItems: string[];
    competitorsMentioned: string[];
}

export interface ProposalAssistantProvider {
    /**
     * Drafts a compelling business proposal based on meeting notes and intelligence.
     */
    draftProposal(companyIntel: any, meetingNotes: MeetingSummary): Promise<string>;
}

export interface SalesCoachProvider {
    /**
     * Analyzes timeline velocity and recommends the next best action for the salesperson.
     */
    recommendNextAction(customerTimeline: any[]): Promise<string>;
}
