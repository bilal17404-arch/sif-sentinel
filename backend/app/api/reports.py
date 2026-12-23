import re
from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, asc
from ..database import get_db
from ..models import SafetyReport, HazardMatch, AuditLog
from ..schemas import ReportCreate, ReportUpdate, ReportResponse, HazardMatchResponse
from ..services.similarity import analyze_and_persist_matches_for_report

router = APIRouter(prefix="/reports", tags=["Safety Reports"])


def generate_next_report_id(db: Session) -> str:
    """Generate sequential report ID like RPT-017."""
    reports = db.query(SafetyReport.id).all()
    max_num = 0
    for (r_id,) in reports:
        m = re.search(r"RPT-(\d+)", r_id)
        if m:
            val = int(m.group(1))
            if val > max_num:
                max_num = val
    return f"RPT-{(max_num + 1):03d}"


@router.get("", response_model=dict)
def get_reports(
    db: Session = Depends(get_db),
    search: Optional[str] = Query(None, description="Search by title, description, equipment, id, location"),
    report_category: Optional[str] = Query(None),
    hazard_category: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    sort_by: str = Query("observed_at", pattern="^(observed_at|created_at|priority|status|title|id)$"),
    sort_order: str = Query("desc", pattern="^(asc|desc)$"),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100)
):
    query = db.query(SafetyReport)

    if search:
        search_fmt = f"%{search.strip()}%"
        query = query.filter(
            or_(
                SafetyReport.title.ilike(search_fmt),
                SafetyReport.description.ilike(search_fmt),
                SafetyReport.equipment.ilike(search_fmt),
                SafetyReport.location.ilike(search_fmt),
                SafetyReport.area.ilike(search_fmt),
                SafetyReport.id.ilike(search_fmt)
            )
        )

    if report_category:
        query = query.filter(SafetyReport.report_category == report_category)
    if hazard_category:
        query = query.filter(SafetyReport.hazard_category == hazard_category)
    if priority:
        query = query.filter(SafetyReport.priority == priority)
    if status:
        query = query.filter(SafetyReport.status == status)

    if date_from:
        try:
            df = datetime.fromisoformat(date_from.replace("Z", "+00:00"))
            query = query.filter(SafetyReport.observed_at >= df)
        except Exception:
            pass

    if date_to:
        try:
            dt = datetime.fromisoformat(date_to.replace("Z", "+00:00"))
            query = query.filter(SafetyReport.observed_at <= dt)
        except Exception:
            pass

    total = query.count()

    # Sorting
    sort_column = getattr(SafetyReport, sort_by, SafetyReport.observed_at)
    if sort_order == "desc":
        query = query.order_by(desc(sort_column))
    else:
        query = query.order_by(asc(sort_column))

    # Pagination
    items = query.offset((page - 1) * page_size).limit(page_size).all()

    return {
        "items": [ReportResponse.model_validate(item) for item in items],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size if total > 0 else 1
    }


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
def create_report(report_in: ReportCreate, db: Session = Depends(get_db)):
    new_id = generate_next_report_id(db)

    report_dict = report_in.model_dump()
    if report_dict.get("is_anonymous"):
        report_dict["reporter_name"] = "Anonymous Reporter"
    elif not report_dict.get("reporter_name"):
        report_dict["reporter_name"] = "Workplace Observer"

    new_report = SafetyReport(
        id=new_id,
        created_at=datetime.now(timezone.utc),
        status="Open",
        is_synthetic=False,
        **report_dict
    )
    db.add(new_report)
    db.commit()
    db.refresh(new_report)

    # Automatically run similarity analysis against historical reports
    matches = analyze_and_persist_matches_for_report(db, new_report)

    # Audit log
    audit = AuditLog(
        entity_type="report",
        entity_id=new_id,
        action="created",
        details=f"Safety report created: '{new_report.title}'. Found {len(matches)} candidate similarity matches."
    )
    db.add(audit)
    db.commit()

    # Format matches response
    match_responses = []
    for m in matches:
        target = m.matched_report if m.source_report_id == new_report.id else m.source_report
        match_responses.append({
            "id": m.id,
            "source_report_id": m.source_report_id,
            "matched_report_id": target.id,
            "similarity_score": m.similarity_score,
            "reviewer_decision": m.reviewer_decision,
            "reviewer_notes": m.reviewer_notes,
            "created_at": m.created_at,
            "matching_evidence": m.matching_evidence,
            "matched_report": ReportResponse.model_validate(target)
        })

    return {
        "report": ReportResponse.model_validate(new_report),
        "matches": match_responses,
        "candidate_matches_count": len(match_responses),
        "message": "Safety observation saved successfully. Similarity analysis completed."
    }


@router.get("/{report_id}", response_model=dict)
def get_report_detail(report_id: str, db: Session = Depends(get_db)):
    report = db.query(SafetyReport).filter(SafetyReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Safety report not found")

    # Fetch candidate matches in either source/target direction
    matches = db.query(HazardMatch).filter(
        (HazardMatch.source_report_id == report_id) | (HazardMatch.matched_report_id == report_id)
    ).order_by(desc(HazardMatch.similarity_score)).all()

    formatted_matches = []
    for m in matches:
        target = m.matched_report if m.source_report_id == report_id else m.source_report
        formatted_matches.append({
            "id": m.id,
            "source_report_id": m.source_report_id,
            "matched_report_id": target.id,
            "similarity_score": m.similarity_score,
            "reviewer_decision": m.reviewer_decision,
            "reviewer_notes": m.reviewer_notes,
            "created_at": m.created_at,
            "matching_evidence": m.matching_evidence,
            "matched_report": ReportResponse.model_validate(target)
        })

    # Fetch associated corrective actions
    actions = [
        {
            "id": a.id,
            "description": a.description,
            "assigned_to": a.assigned_to,
            "due_date": a.due_date,
            "priority": a.priority,
            "status": a.status,
            "completion_notes": a.completion_notes,
            "created_at": a.created_at,
            "completed_at": a.completed_at
        }
        for a in report.corrective_actions
    ]

    return {
        "report": ReportResponse.model_validate(report),
        "matches": formatted_matches,
        "corrective_actions": actions,
        "is_part_of_chain": len(report.chain_links) > 0,
        "chain_id": report.chain_links[0].chain_id if report.chain_links else None
    }


@router.patch("/{report_id}", response_model=ReportResponse)
def update_report(report_id: str, updates: ReportUpdate, db: Session = Depends(get_db)):
    report = db.query(SafetyReport).filter(SafetyReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Safety report not found")

    update_data = updates.model_dump(exclude_unset=True)
    changed_fields = []
    for field, val in update_data.items():
        if val is not None:
            setattr(report, field, val)
            changed_fields.append(f"{field}={val}")

    if changed_fields:
        audit = AuditLog(
            entity_type="report",
            entity_id=report_id,
            action="updated",
            details=f"Updated report fields: {', '.join(changed_fields)}"
        )
        db.add(audit)

    db.commit()
    db.refresh(report)
    return ReportResponse.model_validate(report)


@router.delete("/{report_id}", response_model=dict)
def delete_report(report_id: str, db: Session = Depends(get_db)):
    report = db.query(SafetyReport).filter(SafetyReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Safety report not found")

    title = report.title
    db.delete(report)

    audit = AuditLog(
        entity_type="report",
        entity_id=report_id,
        action="deleted",
        details=f"Deleted safety report: {title}"
    )
    db.add(audit)
    db.commit()

    return {"message": f"Report {report_id} and related candidate matches removed."}
