export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type IncidentStatus = 'Open' | 'Under Review' | 'Action Assigned' | 'Resolved' | 'Closed';
export type ReportCategory = 'Unsafe Act' | 'Unsafe Condition' | 'Near Miss' | 'Other Observation';
export type ActionStatus = 'Pending' | 'In Progress' | 'Completed' | 'Overdue';
export type ReviewDecision = 'pending' | 'accepted' | 'rejected' | 'investigating';
export type ChainReviewStatus = 'Requires Review' | 'Under Investigation' | 'Mitigation In Progress' | 'Verified Resolved' | 'Dismissed';

export interface SafetyReport {
  id: string;
  title: string;
  location: string;
  area: string;
  equipment?: string;
  report_category: ReportCategory;
  hazard_category: string;
  description: string;
  observed_at: string;
  created_at: string;
  priority: Priority;
  status: IncidentStatus;
  reporter_name?: string;
  is_anonymous: boolean;
  immediate_action?: string;
  corrective_action_suggestion?: string;
  is_synthetic: boolean;
}

export interface ReportCreatePayload {
  title: string;
  location: string;
  area: string;
  equipment?: string;
  report_category: ReportCategory;
  hazard_category: string;
  description: string;
  observed_at: string;
  priority: Priority;
  reporter_name?: string;
  is_anonymous: boolean;
  immediate_action?: string;
  corrective_action_suggestion?: string;
}

export interface MatchEvidence {
  similarity_score: number;
  text_similarity: number;
  shared_hazard_keywords: string[];
  shared_equipment?: string | null;
  shared_location: boolean;
  shared_hazard_category: boolean;
  shared_report_category: boolean;
  day_interval: number;
  explanation_summary: string;
}

export interface HazardMatch {
  id: number;
  source_report_id: string;
  matched_report_id: string;
  similarity_score: number;
  reviewer_decision: ReviewDecision;
  reviewer_notes?: string | null;
  created_at: string;
  matching_evidence: MatchEvidence;
  matched_report?: SafetyReport;
}

export interface EscalationChain {
  id: string;
  title: string;
  location: string;
  equipment: string;
  review_status: ChainReviewStatus;
  assigned_reviewer: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  linked_reports_count: number;
  first_observation_date?: string;
  latest_observation_date?: string;
  days_span: number;
  reports: SafetyReport[];
  actions: CorrectiveAction[];
}

export interface CorrectiveAction {
  id: string;
  report_id?: string | null;
  chain_id?: string | null;
  description: string;
  assigned_to: string;
  due_date: string;
  priority: Priority;
  status: ActionStatus;
  completion_notes?: string | null;
  created_at: string;
  completed_at?: string | null;
  is_overdue?: boolean;
  report_title?: string | null;
}

export interface DashboardSummary {
  total_reports: number;
  open_incidents: number;
  high_priority_incidents: number;
  repeated_hazard_groups: number;
  pending_corrective_actions: number;
  completed_corrective_actions: number;
}

export interface ChartDatum {
  date?: string;
  name?: string;
  value?: number;
  count?: number;
  [key: string]: any;
}

export interface DashboardCharts {
  reports_over_time: ChartDatum[];
  category_distribution: ChartDatum[];
  priority_distribution: ChartDatum[];
  action_status_distribution: ChartDatum[];
  frequent_equipment: ChartDatum[];
  frequent_locations: ChartDatum[];
}

export interface RepeatedHazardAlert {
  id: string;
  hazard_or_equipment: string;
  report_count: number;
  latest_observation: string;
  locations: string[];
  review_status: string;
  assigned_reviewer?: string;
  reports: SafetyReport[];
  explanation: string;
}

export interface ProjectInfo {
  project_title: string;
  degree: string;
  year: string;
  institution: string;
  project_guide: string;
  team_members: Array<{ name: string; roll_number: string }>;
  disclaimer: string;
}

export interface AuditLogItem {
  id: number;
  entity_type: string;
  entity_id: string;
  action: string;
  timestamp: string;
  details?: string;
}
