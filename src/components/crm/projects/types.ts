export interface Project {
  id: number;
  contract_id: number;
  sow_id?: number | null;
  proposal_id?: number | null;
  company_research_id?: number | null;
  project_name: string;
  status: string; // Planning, Kickoff, Design, Development, Testing, Client Review, Deployment, Completed, On Hold, Cancelled
  manager: string;
  start_date: string | null;
  target_end_date: string | null;
  priority: string; // Low, Medium, High, Urgent
  health: string; // Good, At Risk, Off Track
  completion_percentage: number;
  created_at: string;
}

export interface ProjectMilestone {
  id: number;
  project_id: number;
  phase_name: string;
  description: string;
  status: string; // Pending, In Progress, Completed
  progress: number;
  completion_date: string | null;
  sort_order: number;
}

export interface ProjectTask {
  id: number;
  milestone_id: number;
  task_title: string;
  description: string;
  priority: string;
  assignee: string;
  status: string; // To Do, In Progress, Review, Done
  estimated_hours: number;
  actual_hours: number;
  due_date: string | null;
  sort_order: number;
}

export interface ProjectNote {
  id: number;
  project_id: number;
  note_type: string; // Internal, Client, Risk, Blocker
  content_text: string;
  created_by: string;
  created_at: string;
}
