export interface FindingDTO {
  category: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
  confidence: number;
  title: string;
  description: string;
  recommendation?: string;
  documentationUrl?: string;
}
