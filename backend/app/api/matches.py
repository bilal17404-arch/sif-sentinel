from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import HazardMatch, AuditLog
from ..schemas import MatchFeedbackRequest

router = APIRouter(prefix="/matches", tags=["Hazard Matching & Feedback"])


@router.post("/{match_id}/feedback", response_model=dict)
def submit_match_feedback(
    match_id: int,
    feedback: MatchFeedbackRequest,
    db: Session = Depends(get_db)
):
    """
    Record human reviewer decision ('accepted', 'rejected', 'investigating')
    for a candidate similarity match. This provides explainable auditability.
    """
    match = db.query(HazardMatch).filter(HazardMatch.id == match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Hazard match candidate not found")

    decision = feedback.decision.lower().strip()
    if decision not in ["accepted", "rejected", "investigating", "pending"]:
        raise HTTPException(status_code=400, detail="Invalid decision. Choose accepted, rejected, or investigating.")

    match.reviewer_decision = decision
    if feedback.notes is not None:
        match.reviewer_notes = feedback.notes

    audit = AuditLog(
        entity_type="match",
        entity_id=str(match_id),
        action="feedback_recorded",
        details=f"Reviewer decision updated to '{decision}' for match between {match.source_report_id} and {match.matched_report_id}. Notes: {feedback.notes or 'None'}"
    )
    db.add(audit)
    db.commit()

    return {
        "match_id": match.id,
        "source_report_id": match.source_report_id,
        "matched_report_id": match.matched_report_id,
        "reviewer_decision": match.reviewer_decision,
        "reviewer_notes": match.reviewer_notes,
        "message": f"Reviewer feedback recorded: {decision.title()}."
    }
