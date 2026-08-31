export type DiscoveryQueueType = 'Immediate' | 'Scheduled' | 'Recurring' | 'Manual';

export interface DiscoveryQueueItem {
  id: string;
  jobId: number;
  queueType: DiscoveryQueueType;
  priority: number;
  scheduledFor?: Date;
  cronExpression?: string;
  status: 'Waiting' | 'Processing' | 'Completed' | 'Failed';
  retryCount: number;
  createdAt: Date;
}
