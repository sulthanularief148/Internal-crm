export interface ScanJobDTO {
  id: number;
  uuid: string;
  companyId: number;
  status: 'Queued' | 'Running' | 'Completed' | 'Failed' | 'Retrying' | 'Cancelled';
  targetUrl: string;
  startedAt?: Date;
  completedAt?: Date;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}
