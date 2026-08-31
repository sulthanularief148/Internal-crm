export interface ILeadScoringEngine {
  calculateScore(leadId: string): Promise<number>;
}
