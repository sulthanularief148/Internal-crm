export interface ScanResultDTO {
  id: number;
  uuid: string;
  jobId: number;
  overallHealthScore: number;
  seoScore: number;
  accessibilityScore: number;
  securityScore: number;
  performanceScore: number;
  contentScore: number;
  technicalScore: number;
  businessScore: number;
  createdAt: Date;
}
