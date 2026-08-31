export type DiscoveryJobStatus = 
  | 'Created'
  | 'Queued'
  | 'Running'
  | 'Paused'
  | 'Completed'
  | 'Failed'
  | 'Cancelled'
  | 'Archived';

export interface DiscoveryJob {
  id: number;
  uuid: string;
  profileId?: number;
  sourceId: string;
  status: DiscoveryJobStatus;
  totalRecordsFound: number;
  recordsProcessed: number;
  duplicatesFound: number;
  errorsEncountered: number;
  startedAt?: Date;
  completedAt?: Date;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DiscoveryTask {
  id: number;
  jobId: number;
  taskType: string;
  status: 'Pending' | 'Running' | 'Completed' | 'Failed';
  payload: any;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}
