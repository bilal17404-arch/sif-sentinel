import csv
import io
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc
from ..database import get_db
from ..models import SafetyReport

router = APIRouter(prefix="/export", tags=["Export"])


@router.get("/reports.csv")
def export_reports_csv(
    db: Session = Depends(get_db),
    search: Optional[str] = Query(None),
    report_category: Optional[str] = Query(None),
    hazard_category: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    status: Optional[str] = Query(None)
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

    reports = query.order_by(desc(SafetyReport.observed_at)).all()

    output = io.StringIO()
    writer = csv.writer(output)

    # Header
    writer.writerow([
        "Report ID",
        "Title",
        "Location",
        "Area",
        "Equipment",
        "Report Category",
        "Hazard Category",
        "Priority",
        "Status",
        "Observed At (UTC)",
        "Reporter Name",
        "Anonymous",
        "Immediate Action Taken",
        "Corrective Action Suggestion",
        "Synthetic Record"
    ])

    for r in reports:
        writer.writerow([
            r.id,
            r.title,
            r.location,
            r.area,
            r.equipment,
            r.report_category,
            r.hazard_category,
            r.priority,
            r.status,
            r.observed_at.strftime("%Y-%m-%d %H:%M:%S") if r.observed_at else "",
            r.reporter_name,
            "Yes" if r.is_anonymous else "No",
            r.immediate_action or "",
            r.corrective_action_suggestion or "",
            "Yes" if r.is_synthetic else "No"
        ])

    csv_data = output.getvalue()
    filename = f"sif_sentinel_reports_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"

    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
