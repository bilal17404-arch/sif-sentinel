import re
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import desc, or_
from ..database import get_db
from ..models import CorrectiveAction, SafetyReport, AuditLog
from ..schemas import CorrectiveActionCreate, CorrectiveActionUpdate, CorrectiveActionResponse
from ..utils.dates import is_overdue, now_utc_naive, to_naive

router = APIRouter(prefix="/actions", tags=["Corrective Actions"])


def generate_next_action_id(db: Session) -> str:
    actions = db.query(CorrectiveAction.id).all()
    max_num = 0
    for (a_id,) in actions:
        m = re.search(r"ACT-(\d+)", a_id)
        if m:
            val = int(m.group(1))
            if val > max_num:
                max_num = val
    return f"ACT-{(max_num + 1):03d}"


def serialize_action(a: CorrectiveAction) -> CorrectiveActionResponse:
    overdue_flag = is_overdue(a.due_date, a.status)
    return CorrectiveActionResponse(
        id=a.id,
        report_id=a.report_id,
        chain_id=a.chain_id,
        description=a.description,
        assigned_to=a.assigned_to,
        due_date=a.due_date,
        priority=a.priority,
        status="Overdue" if overdue_flag and a.status != "Completed" else a.status,
        completion_notes=a.completion_notes,
        created_at=a.created_at,
        completed_at=a.completed_at,
        is_overdue=overdue_flag,
        report_title=a.report.title if a.report else None
    )


@router.get("", response_model=List[CorrectiveActionResponse])
def list_actions(
    db: Session = Depends(get_db),
    status: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    assigned_to: Optional[str] = Query(None),
    report_id: Optional[str] = Query(None),
    overdue_only: bool = Query(False)
):
    query = db.query(CorrectiveAction)
    now = now_utc_naive()

    if report_id:
        query = query.filter(CorrectiveAction.report_id == report_id)
    if priority:
        query = query.filter(CorrectiveAction.priority == priority)
    if assigned_to:
        query = query.filter(CorrectiveAction.assigned_to.ilike(f"%{assigned_to}%"))

    if overdue_only:
        query = query.filter(
            CorrectiveAction.status != "Completed",
            CorrectiveAction.due_date < now
        )
    elif status:
        if status == "Overdue":
            query = query.filter(
                CorrectiveAction.status != "Completed",
                CorrectiveAction.due_date < now
            )
        else:
            query = query.filter(CorrectiveAction.status == status)

    actions = query.order_by(desc(CorrectiveAction.created_at)).all()
    return [serialize_action(a) for a in actions]


@router.post("", response_model=CorrectiveActionResponse, status_code=status.HTTP_201_CREATED)
def create_action(action_in: CorrectiveActionCreate, db: Session = Depends(get_db)):
    new_id = generate_next_action_id(db)

    # Verify report_id if given
    if action_in.report_id:
        rep = db.query(SafetyReport).filter(SafetyReport.id == action_in.report_id).first()
        if not rep:
            raise HTTPException(status_code=404, detail="Referenced report not found")
        # Update report status to "Action Assigned" if currently "Open" or "Under Review"
        if rep.status in ["Open", "Under Review"]:
            rep.status = "Action Assigned"

    action = CorrectiveAction(
        id=new_id,
        report_id=action_in.report_id,
        chain_id=action_in.chain_id,
        description=action_in.description,
        assigned_to=action_in.assigned_to,
        due_date=to_naive(action_in.due_date),
        priority=action_in.priority or "Medium",
        status=action_in.status or "Pending",
        completion_notes=action_in.completion_notes,
        created_at=now_utc_naive(),
    )
    db.add(action)
    db.commit()
    db.refresh(action)

    audit = AuditLog(
        entity_type="action",
        entity_id=new_id,
        action="created",
        details=f"Action '{new_id}' assigned to {action.assigned_to} for report {action.report_id or 'General'}."
    )
    db.add(audit)
    db.commit()

    return serialize_action(action)


@router.patch("/{action_id}", response_model=CorrectiveActionResponse)
def update_action(
    action_id: str,
    updates: CorrectiveActionUpdate,
    db: Session = Depends(get_db)
):
    action = db.query(CorrectiveAction).filter(CorrectiveAction.id == action_id).first()
    if not action:
        raise HTTPException(status_code=404, detail="Corrective action not found")

    if updates.description is not None:
        action.description = updates.description
    if updates.assigned_to is not None:
        action.assigned_to = updates.assigned_to
    if updates.due_date is not None:
        action.due_date = to_naive(updates.due_date)
    if updates.priority is not None:
        action.priority = updates.priority
    if updates.status is not None:
        action.status = updates.status
        if updates.status == "Completed" and not action.completed_at:
            action.completed_at = now_utc_naive()
        elif updates.status != "Completed":
            action.completed_at = None
    if updates.completion_notes is not None:
        action.completion_notes = updates.completion_notes

    db.commit()
    db.refresh(action)

    audit = AuditLog(
        entity_type="action",
        entity_id=action_id,
        action="updated",
        details=f"Action '{action_id}' updated to status '{action.status}'."
    )
    db.add(audit)
    db.commit()

    return serialize_action(action)


@router.delete("/{action_id}", response_model=dict)
def delete_action(action_id: str, db: Session = Depends(get_db)):
    action = db.query(CorrectiveAction).filter(CorrectiveAction.id == action_id).first()
    if not action:
        raise HTTPException(status_code=404, detail="Corrective action not found")

    db.delete(action)
    audit = AuditLog(
        entity_type="action",
        entity_id=action_id,
        action="deleted",
        details=f"Action '{action_id}' deleted."
    )
    db.add(audit)
    db.commit()

    return {"message": f"Action {action_id} deleted."}
