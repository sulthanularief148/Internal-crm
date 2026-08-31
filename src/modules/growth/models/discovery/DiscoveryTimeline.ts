export type DiscoveryTimelineEvent = 
  | 'Job Created'
  | 'Connector Started'
  | 'Records Retrieved'
  | 'Validation Complete'
  | 'Normalization Complete'
  | 'Duplicates Found'
  | 'Import Complete'
  | 'Pipeline Complete'
  | 'Error Encountered';

export interface DiscoveryTimelineEntry {
  id: string;
  jobId: number;
  event: DiscoveryTimelineEvent;
  details: string;
  metadata?: any;
  timestamp: Date;
}
