from datetime import datetime, timezone
import json
from sqlalchemy import (
    Column,
    String,
    Integer,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
    Text,
    Index,
    UniqueConstraint
)
from sqlalchemy.orm import relationship
from .database import Base


def utcnow():
    return datetime.now(timezone.utc)


class SafetyReport(Base):
    __tablename__ = "safety_reports"

    id = Column(String(32), primary_key=True, index=True)  # e.g., "RPT-001"
    title = Column(String(255), nullable=False, index=True)
    location = Column(String(255), nullable=False, index=True)
    area = Column(String(255), nullable=False)
    equipment = Column(String(255), nullable=True, default="N/A", index=True)
    report_category = Column(String(64), nullable=False, index=True)  # Unsafe Act, Unsafe Condition, Near Miss, Other Observation
    hazard_category = Column(String(128), nullable=False, index=True)  # Slippery Surface, Oil or Chemical Leakage, etc.
    description = Column(Text, nullable=False)
    observed_at = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=utcnow, nullable=False)
    priority = Column(String(32), nullable=False, default="Medium", index=True)  # Low, Medium, High, Critical
    status = Column(String(32), nullable=False, default="Open", index=True)  # Open, Under Review, Action Assigned, Resolved, Closed
    reporter_name = Column(String(128), nullable=True, default="Anonymous Reporter")
    is_anonymous = Column(Boolean, default=False, nullable=False)
    immediate_action = Column(Text, nullable=True)
    corrective_action_suggestion = Column(Text, nullable=True)
    is_synthetic = Column(Boolean, default=False, nullable=False)

    # Relationships
    matches_as_source = relationship(
        "HazardMatch",
        foreign_keys="HazardMatch.source_report_id",
        back_populates="source_report",
        cascade="all, delete-orphan",
    )
    matches_as_target = relationship(
        "HazardMatch",
        foreign_keys="HazardMatch.matched_report_id",
        back_populates="matched_report",
        cascade="all, delete-orphan",
    )
    chain_links = relationship("ChainReport", back_populates="report", cascade="all, delete-orphan")
    corrective_actions = relationship("CorrectiveAction", back_populates="report", cascade="all, delete-orphan")


class HazardMatch(Base):
    __tablename__ = "hazard_matches"

    id = Column(Integer, primary_key=True, autoincrement=True)
    source_report_id = Column(String(32), ForeignKey("safety_reports.id", ondelete="CASCADE"), nullable=False, index=True)
    matched_report_id = Column(String(32), ForeignKey("safety_reports.id", ondelete="CASCADE"), nullable=False, index=True)
    similarity_score = Column(Float, nullable=False)  # 0.00 to 1.00 (Prototype TF-IDF cosine score)
    matching_evidence_json = Column(Text, nullable=False, default="{}")
    reviewer_decision = Column(String(32), nullable=False, default="pending")  # pending, accepted, rejected, investigating
    reviewer_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utcnow, nullable=False)

    __table_args__ = (
        UniqueConstraint("source_report_id", "matched_report_id", name="uq_source_matched_report"),
    )

    source_report = relationship("SafetyReport", foreign_keys=[source_report_id], back_populates="matches_as_source")
    matched_report = relationship("SafetyReport", foreign_keys=[matched_report_id], back_populates="matches_as_target")

    @property
    def matching_evidence(self):
        try:
            return json.loads(self.matching_evidence_json)
        except Exception:
            return {}

    @matching_evidence.setter
    def matching_evidence(self, value):
        self.matching_evidence_json = json.dumps(value)


class EscalationChain(Base):
    __tablename__ = "escalation_chains"

    id = Column(String(32), primary_key=True, index=True)  # e.g., "CHN-001"
    title = Column(String(255), nullable=False)
    location = Column(String(255), nullable=False, index=True)
    equipment = Column(String(255), nullable=True, default="N/A", index=True)
    review_status = Column(String(64), nullable=False, default="Requires Review")  # Requires Review, Under Investigation, Mitigation In Progress, Verified Resolved, Dismissed
    assigned_reviewer = Column(String(128), nullable=False, default="Unassigned")
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utcnow, nullable=False)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow, nullable=False)

    chain_reports = relationship("ChainReport", back_populates="chain", cascade="all, delete-orphan", order_by="ChainReport.order_index")
    corrective_actions = relationship("CorrectiveAction", back_populates="chain", cascade="all, delete-orphan")


class ChainReport(Base):
    __tablename__ = "chain_reports"

    id = Column(Integer, primary_key=True, autoincrement=True)
    chain_id = Column(String(32), ForeignKey("escalation_chains.id", ondelete="CASCADE"), nullable=False, index=True)
    report_id = Column(String(32), ForeignKey("safety_reports.id", ondelete="CASCADE"), nullable=False, index=True)
    order_index = Column(Integer, default=0, nullable=False)

    chain = relationship("EscalationChain", back_populates="chain_reports")
    report = relationship("SafetyReport", back_populates="chain_links")


class CorrectiveAction(Base):
    __tablename__ = "corrective_actions"

    id = Column(String(32), primary_key=True, index=True)  # e.g., "ACT-001"
    report_id = Column(String(32), ForeignKey("safety_reports.id", ondelete="SET NULL"), nullable=True, index=True)
    chain_id = Column(String(32), ForeignKey("escalation_chains.id", ondelete="SET NULL"), nullable=True, index=True)
    description = Column(Text, nullable=False)
    assigned_to = Column(String(128), nullable=False)
    due_date = Column(DateTime, nullable=False)
    priority = Column(String(32), nullable=False, default="Medium")  # Low, Medium, High, Critical
    status = Column(String(32), nullable=False, default="Pending")  # Pending, In Progress, Completed, Overdue
    completion_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utcnow, nullable=False)
    completed_at = Column(DateTime, nullable=True)

    report = relationship("SafetyReport", back_populates="corrective_actions")
    chain = relationship("EscalationChain", back_populates="corrective_actions")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    entity_type = Column(String(64), nullable=False, index=True)  # report, match, chain, action, setting
    entity_id = Column(String(64), nullable=False, index=True)
    action = Column(String(64), nullable=False)  # created, updated, status_changed, feedback_submitted, etc.
    timestamp = Column(DateTime, default=utcnow, nullable=False)
    details = Column(Text, nullable=True)


class AppSetting(Base):
    __tablename__ = "app_settings"

    key = Column(String(64), primary_key=True)
    value = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
