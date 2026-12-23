import re
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import desc
from ..database import get_db
from ..models import EscalationChain, ChainReport, SafetyReport, AuditLog, CorrectiveAction
from ..utils.dates import is_overdue
from ..schemas import (
    EscalationChainCreate,
    EscalationChainUpdate,
    EscalationChainResponse,
    ReportResponse,
    CorrectiveActionResponse,
)

router = APIRouter(prefix="/escalation-chains", tags=["Escalation Chains"])


def generate_next_chain_id(db: Session) -> str:
    chains = db.query(EscalationChain.id).all()
    max_num = 0
    for (c_id,) in chains:
        m = re.search(r"CHN-(\d+)", c_id)
        if m:
            val = int(m.group(1))
            if val > max_num:
                max_num = val
    return f"CHN-{(max_num + 1):03d}"


def serialize_chain(chain: EscalationChain) -> dict:
    # Gather reports in timeline order (observed_at asc)
    reports = [cr.report for cr in chain.chain_reports if cr.report]
    reports.sort(key=lambda r: r.observed_at)

    first_date = reports[0].observed_at if reports else None
    latest_date = reports[-1].observed_at if reports else None
    days_span = 0
    if first_date and latest_date:
        days_span = max(0, int((latest_date - first_date).total_seconds() // 86400))

    actions = [
        CorrectiveActionResponse(
            id=a.id,
            description=a.description,
            assigned_to=a.assigned_to,
            due_date=a.due_date,
            priority=a.priority,
            status=a.status,
            completion_notes=a.completion_notes,
            created_at=a.created_at,
            completed_at=a.completed_at,
            is_overdue=is_overdue(a.due_date, a.status),
            report_title=a.report.title if a.report else None
        )
        for a in chain.corrective_actions
    ]

    return {
        "id": chain.id,
        "title": chain.title,
        "location": chain.location,
        "equipment": chain.equipment or "N/A",
        "review_status": chain.review_status,
        "assigned_reviewer": chain.assigned_reviewer,
        "notes": chain.notes,
        "created_at": chain.created_at,
        "updated_at": chain.updated_at,
        "linked_reports_count": len(reports),
        "first_observation_date": first_date,
        "latest_observation_date": latest_date,
        "days_span": days_span,
        "reports": [ReportResponse.model_validate(r) for r in reports],
        "actions": actions
    }


@router.get("", response_model=List[dict])
def list_escalation_chains(
    db: Session = Depends(get_db),
    status: Optional[str] = Query(None),
    equipment: Optional[str] = Query(None)
):
    query = db.query(EscalationChain)
    if status:
        query = query.filter(EscalationChain.review_status == status)
    if equipment:
        query = query.filter(EscalationChain.equipment.ilike(f"%{equipment}%"))

    chains = query.order_by(desc(EscalationChain.updated_at)).all()
    return [serialize_chain(c) for c in chains]


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
def create_escalation_chain(
    chain_in: EscalationChainCreate,
    db: Session = Depends(get_db)
):
    new_id = generate_next_chain_id(db)
    chain = EscalationChain(
        id=new_id,
        title=chain_in.title,
        location=chain_in.location,
        equipment=chain_in.equipment or "N/A",
        review_status=chain_in.review_status or "Requires Review",
        assigned_reviewer=chain_in.assigned_reviewer or "Unassigned",
        notes=chain_in.notes,
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc),
    )
    db.add(chain)
    db.commit()

    # Link reports
    for idx, r_id in enumerate(chain_in.report_ids):
        rep = db.query(SafetyReport).filter(SafetyReport.id == r_id).first()
        if rep:
            link = ChainReport(chain_id=new_id, report_id=r_id, order_index=idx + 1)
            db.add(link)
    db.commit()
    db.refresh(chain)

    audit = AuditLog(
        entity_type="chain",
        entity_id=new_id,
        action="created",
        details=f"Escalation chain created: '{chain.title}' with {len(chain_in.report_ids)} linked observations."
    )
    db.add(audit)
    db.commit()

    return serialize_chain(chain)


@router.get("/{chain_id}", response_model=dict)
def get_escalation_chain(chain_id: str, db: Session = Depends(get_db)):
    chain = db.query(EscalationChain).filter(EscalationChain.id == chain_id).first()
    if not chain:
        raise HTTPException(status_code=404, detail="Escalation chain not found")
    return serialize_chain(chain)


@router.patch("/{chain_id}", response_model=dict)
def update_escalation_chain(
    chain_id: str,
    updates: EscalationChainUpdate,
    db: Session = Depends(get_db)
):
    chain = db.query(EscalationChain).filter(EscalationChain.id == chain_id).first()
    if not chain:
        raise HTTPException(status_code=404, detail="Escalation chain not found")

    if updates.title is not None:
        chain.title = updates.title
    if updates.location is not None:
        chain.location = updates.location
    if updates.equipment is not None:
        chain.equipment = updates.equipment
    if updates.review_status is not None:
        chain.review_status = updates.review_status
    if updates.assigned_reviewer is not None:
        chain.assigned_reviewer = updates.assigned_reviewer
    if updates.notes is not None:
        chain.notes = updates.notes

    if updates.report_ids is not None:
        # Re-link reports
        db.query(ChainReport).filter(ChainReport.chain_id == chain_id).delete()
        for idx, r_id in enumerate(updates.report_ids):
            rep = db.query(SafetyReport).filter(SafetyReport.id == r_id).first()
            if rep:
                db.add(ChainReport(chain_id=chain_id, report_id=r_id, order_index=idx + 1))

    chain.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(chain)

    audit = AuditLog(
        entity_type="chain",
        entity_id=chain_id,
        action="updated",
        details=f"Escalation chain '{chain_id}' updated (Status: {chain.review_status})."
    )
    db.add(audit)
    db.commit()

    return serialize_chain(chain)


@router.post("/{chain_id}/reports", response_model=dict)
def link_report_to_chain(
    chain_id: str,
    payload: dict,
    db: Session = Depends(get_db)
):
    report_id = payload.get("report_id")
    if not report_id:
        raise HTTPException(status_code=400, detail="report_id is required")

    chain = db.query(EscalationChain).filter(EscalationChain.id == chain_id).first()
    if not chain:
        raise HTTPException(status_code=404, detail="Escalation chain not found")

    report = db.query(SafetyReport).filter(SafetyReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    existing = db.query(ChainReport).filter(
        ChainReport.chain_id == chain_id,
        ChainReport.report_id == report_id
    ).first()

    if not existing:
        max_idx = db.query(ChainReport).filter(ChainReport.chain_id == chain_id).count()
        db.add(ChainReport(chain_id=chain_id, report_id=report_id, order_index=max_idx + 1))
        chain.updated_at = datetime.now(timezone.utc)
        db.commit()

    return serialize_chain(chain)


@router.delete("/{chain_id}/reports/{report_id}", response_model=dict)
def unlink_report_from_chain(
    chain_id: str,
    report_id: str,
    db: Session = Depends(get_db)
):
    chain = db.query(EscalationChain).filter(EscalationChain.id == chain_id).first()
    if not chain:
        raise HTTPException(status_code=404, detail="Escalation chain not found")

    link = db.query(ChainReport).filter(
        ChainReport.chain_id == chain_id,
        ChainReport.report_id == report_id
    ).first()

    if link:
        db.delete(link)
        chain.updated_at = datetime.now(timezone.utc)
        db.commit()

    return serialize_chain(chain)
