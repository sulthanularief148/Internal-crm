// Lead Qualification DTOs

export interface QualificationResultDTO<T> {
  reason: string;
  evidence: string[];
  confidence: number;
  data: T;
}

export type QualificationLevel = 'Cold' | 'Warm' | 'Qualified' | 'Sales Qualified (SQL)' | 'Marketing Qualified (MQL)' | 'Enterprise' | 'Strategic' | 'Partner' | 'Rejected';
export type Temperature = 'Cold' | 'Warm' | 'Hot' | 'Very Hot';
export type Urgency = 'Immediate' | 'Today' | 'This Week' | 'This Month' | 'Nurture' | 'Archive';

export interface LeadScoreDTO {
  totalScore: number;
  temperature: Temperature;
  urgency: Urgency;
  qualificationLevel: QualificationLevel;
}

export interface SalesReadinessDTO {
  readinessScore: number;
  readinessLevel: 'Not Ready' | 'Low' | 'Medium' | 'High' | 'Immediate';
}

export interface EngagementStrategyDTO {
  strategyName: string;
  description: string;
}

export interface DecisionDTO {
  decisionAction: 'Contact Immediately' | 'Schedule Discovery Call' | 'Send Website Audit' | 'Send Capability Statement' | 'Prepare Proposal' | 'Assign Senior Consultant' | 'Assign Founder' | 'Assign Enterprise Team' | 'Nurture' | 'Archive' | 'Manual Review';
  reason: string;
  priority: 'High' | 'Medium' | 'Low';
  deadline: string;
}

export interface SalesAssignmentDTO {
  recommendedRole: 'Founder' | 'CEO' | 'Business Development' | 'Sales Executive' | 'Technical Consultant' | 'Enterprise Consultant' | 'Future AI Agent';
  reason: string;
}

export interface FollowupPlanDTO {
  followupDays: number;
  actionType: string;
}

export interface LeadQualificationDTO {
  score: QualificationResultDTO<LeadScoreDTO>;
  readiness: QualificationResultDTO<SalesReadinessDTO>;
  strategy: QualificationResultDTO<EngagementStrategyDTO>;
  decision: QualificationResultDTO<DecisionDTO>;
  assignment: QualificationResultDTO<SalesAssignmentDTO>;
  followup: QualificationResultDTO<FollowupPlanDTO>;
}

// Future Extension Interfaces (Module 13)
export interface IAiQualification {
  qualify(lead: LeadQualificationDTO): Promise<any>;
}
export interface IAutomaticCrmAssignment {
  assign(lead: LeadQualificationDTO): Promise<any>;
}
export interface IMeetingScheduler {
  schedule(lead: LeadQualificationDTO): Promise<any>;
}
export interface IProposalGenerator {
  generate(lead: LeadQualificationDTO): Promise<any>;
}
export interface IWebsiteAuditGenerator {
  generate(lead: LeadQualificationDTO): Promise<any>;
}
export interface IEmailAutomation {
  send(lead: LeadQualificationDTO): Promise<any>;
}
export interface IWhatsAppAutomation {
  send(lead: LeadQualificationDTO): Promise<any>;
}
export interface IExecutiveDashboard {
  render(lead: LeadQualificationDTO): Promise<any>;
}
