from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, ConfigDict


# --- Report Schemas ---
class ReportBase(BaseModel):
    title: str = Field(..., min_length=3, max_length=255, description="Clear, concise report title")
    location: str = Field(..., min_length=2, max_length=255, description="Building, plant, or department")
    area: str = Field(..., min_length=2, max_length=255, description="Specific bay, room, or zone")
    equipment: Optional[str] = Field("N/A", max_length=255, description="Equipment or machine tag (e.g., Pump M-03)")
    report_category: str = Field(..., description="Unsafe Act, Unsafe Condition, Near Miss, Other Observation")
    hazard_category: str = Field(..., description="Slippery Surface, Oil or Chemical Leakage, etc.")
    description: str = Field(..., min_length=10, description="Detailed observation description")
    observed_at: datetime = Field(..., description="When the incident was observed")
    priority: str = Field("Medium", description="Low, Medium, High, Critical")
    reporter_name: Optional[str] = Field(None, max_length=128)
    is_anonymous: bool = Field(False)
    immediate_action: Optional[str] = Field(None)
    corrective_action_suggestion: Optional[str] = Field(None)


class ReportCreate(ReportBase):
    pass


class ReportUpdate(BaseModel):
    title: Optional[str] = None
    location: Optional[str] = None
    area: Optional[str] = None
    equipment: Optional[str] = None
    report_category: Optional[str] = None
    hazard_category: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    immediate_action: Optional[str] = None
    corrective_action_suggestion: Optional[str] = None


class ReportResponse(ReportBase):
    id: str
    created_at: datetime
    status: str
    is_synthetic: bool

    model_config = ConfigDict(from_attributes=True)


# --- Match Schemas ---
class MatchEvidence(BaseModel):
    similarity_score: float
    shared_hazard_keywords: List[str]
    shared_equipment: Optional[str] = None
    shared_location: bool
    shared_report_category: bool
    day_interval: int
    text_similarity: float
    explanation_summary: str


class HazardMatchResponse(BaseModel):
    id: int
    source_report_id: str
    matched_report_id: str
    similarity_score: float
    reviewer_decision: str
    reviewer_notes: Optional[str] = None
    created_at: datetime
    matching_evidence: Dict[str, Any]
    matched_report: Optional[ReportResponse] = None

    model_config = ConfigDict(from_attributes=True)


class MatchFeedbackRequest(BaseModel):
    decision: str = Field(..., description="'accepted', 'rejected', 'investigating'")
    notes: Optional[str] = None


# --- Corrective Action Schemas ---
class CorrectiveActionBase(BaseModel):
    description: str = Field(..., min_length=5)
    assigned_to: str = Field(..., min_length=2)
    due_date: datetime
    priority: str = Field("Medium")
    status: str = Field("Pending")
    completion_notes: Optional[str] = None
    report_id: Optional[str] = None
    chain_id: Optional[str] = None


class CorrectiveActionCreate(CorrectiveActionBase):
    pass


class CorrectiveActionUpdate(BaseModel):
    description: Optional[str] = None
    assigned_to: Optional[str] = None
    due_date: Optional[datetime] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    completion_notes: Optional[str] = None


class CorrectiveActionResponse(CorrectiveActionBase):
    id: str
    created_at: datetime
    completed_at: Optional[datetime] = None
    is_overdue: bool = False
    report_title: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


# --- Escalation Chain Schemas ---
class EscalationChainCreate(BaseModel):
    title: str = Field(..., min_length=3)
    location: str
    equipment: Optional[str] = "N/A"
    assigned_reviewer: Optional[str] = "Unassigned"
    review_status: Optional[str] = "Requires Review"
    notes: Optional[str] = None
    report_ids: List[str] = []


class EscalationChainUpdate(BaseModel):
    title: Optional[str] = None
    location: Optional[str] = None
    equipment: Optional[str] = None
    review_status: Optional[str] = None
    assigned_reviewer: Optional[str] = None
    notes: Optional[str] = None
    report_ids: Optional[List[str]] = None


class EscalationChainResponse(BaseModel):
    id: str
    title: str
    location: str
    equipment: Optional[str] = "N/A"
    review_status: str
    assigned_reviewer: str
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    linked_reports_count: int
    first_observation_date: Optional[datetime] = None
    latest_observation_date: Optional[datetime] = None
    days_span: int = 0
    reports: List[ReportResponse] = []
    actions: List[CorrectiveActionResponse] = []

    model_config = ConfigDict(from_attributes=True)


# --- Dashboard & Analytics Schemas ---
class DashboardSummaryResponse(BaseModel):
    total_reports: int
    open_incidents: int
    high_priority_incidents: int
    repeated_hazard_groups: int
    pending_corrective_actions: int
    completed_corrective_actions: int


class DashboardChartsResponse(BaseModel):
    reports_over_time: List[Dict[str, Any]]
    category_distribution: List[Dict[str, Any]]
    priority_distribution: List[Dict[str, Any]]
    action_status_distribution: List[Dict[str, Any]]
    frequent_equipment: List[Dict[str, Any]]
    frequent_locations: List[Dict[str, Any]]


class RepeatedHazardAlert(BaseModel):
    id: str
    hazard_or_equipment: str
    report_count: int
    latest_observation: datetime
    locations: List[str]
    review_status: str
    reports: List[ReportResponse]
    explanation: str


# --- App Setting Schema ---
class AppSettingResponse(BaseModel):
    key: str
    value: str
    description: Optional[str] = None


class AppSettingUpdate(BaseModel):
    value: str
