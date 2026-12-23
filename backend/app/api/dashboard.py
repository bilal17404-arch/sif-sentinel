from datetime import datetime, timezone
from collections import defaultdict
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from ..database import get_db
from ..models import SafetyReport, EscalationChain, CorrectiveAction, HazardMatch
from ..utils.dates import is_overdue
from ..schemas import (
    DashboardSummaryResponse,
    DashboardChartsResponse,
    ReportResponse,
)

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary", response_model=DashboardSummaryResponse)
def get_dashboard_summary(db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    total_reports = db.query(SafetyReport).count()
    open_incidents = db.query(SafetyReport).filter(SafetyReport.status.in_(["Open", "Under Review", "Action Assigned"])).count()
    high_priority = db.query(SafetyReport).filter(SafetyReport.priority.in_(["High", "Critical"])).count()
    chains_count = db.query(EscalationChain).count()

    pending_actions = db.query(CorrectiveAction).filter(CorrectiveAction.status != "Completed").count()
    completed_actions = db.query(CorrectiveAction).filter(CorrectiveAction.status == "Completed").count()

    return DashboardSummaryResponse(
        total_reports=total_reports,
        open_incidents=open_incidents,
        high_priority_incidents=high_priority,
        repeated_hazard_groups=chains_count,
        pending_corrective_actions=pending_actions,
        completed_corrective_actions=completed_actions
    )


@router.get("/charts", response_model=DashboardChartsResponse)
def get_dashboard_charts(db: Session = Depends(get_db)):
    reports = db.query(SafetyReport).order_by(SafetyReport.observed_at.asc()).all()

    # 1. Reports over time (aggregated by date)
    date_counts = defaultdict(int)
    for r in reports:
        d_str = r.observed_at.strftime("%Y-%m-%d")
        date_counts[d_str] += 1
    reports_over_time = [{"date": d, "count": c} for d, c in sorted(date_counts.items())]

    # 2. Category distribution
    cat_counts = defaultdict(int)
    for r in reports:
        cat_counts[r.report_category] += 1
    category_distribution = [{"name": k, "value": v} for k, v in cat_counts.items()]

    # 3. Priority distribution
    prio_counts = {"Low": 0, "Medium": 0, "High": 0, "Critical": 0}
    for r in reports:
        if r.priority in prio_counts:
            prio_counts[r.priority] += 1
    priority_distribution = [{"name": k, "value": v} for k, v in prio_counts.items()]

    # 4. Corrective Action status
    actions = db.query(CorrectiveAction).all()
    action_counts = {"Pending": 0, "In Progress": 0, "Completed": 0, "Overdue": 0}
    for a in actions:
        if a.status == "Completed":
            action_counts["Completed"] += 1
        elif is_overdue(a.due_date, a.status):
            action_counts["Overdue"] += 1
        elif a.status in action_counts:
            action_counts[a.status] += 1
        else:
            action_counts["Pending"] += 1
    action_status_distribution = [{"name": k, "value": v} for k, v in action_counts.items()]

    # 5. Frequently reported equipment
    eq_counts = defaultdict(int)
    for r in reports:
        eq = (r.equipment or "").strip()
        if eq and eq != "N/A":
            eq_counts[eq] += 1
    top_equipment = sorted([{"name": k, "value": v} for k, v in eq_counts.items()], key=lambda x: x["value"], reverse=True)[:6]

    # 6. Frequently reported locations
    loc_counts = defaultdict(int)
    for r in reports:
        loc = (r.location or "").strip()
        if loc:
            loc_counts[loc] += 1
    top_locations = sorted([{"name": k, "value": v} for k, v in loc_counts.items()], key=lambda x: x["value"], reverse=True)[:6]

    return DashboardChartsResponse(
        reports_over_time=reports_over_time,
        category_distribution=category_distribution,
        priority_distribution=priority_distribution,
        action_status_distribution=action_status_distribution,
        frequent_equipment=top_equipment,
        frequent_locations=top_locations
    )


@router.get("/alerts")
def get_repeated_hazard_alerts(db: Session = Depends(get_db)):
    """Return recurring hazard clusters identified via escalation chains and accepted matches."""
    chains = db.query(EscalationChain).all()
    alerts = []

    for c in chains:
        reps = [cr.report for cr in c.chain_reports if cr.report]
        reps.sort(key=lambda r: r.observed_at)
        locs = list(set([r.location for r in reps if r.location]))
        latest_date = reps[-1].observed_at if reps else c.updated_at

        alerts.append({
            "id": c.id,
            "hazard_or_equipment": f"{c.equipment} — {c.title}" if c.equipment != "N/A" else c.title,
            "report_count": len(reps),
            "latest_observation": latest_date,
            "locations": locs,
            "review_status": c.review_status,
            "assigned_reviewer": c.assigned_reviewer,
            "reports": [ReportResponse.model_validate(r) for r in reps],
            "explanation": c.notes or "Multiple recurring reports matched across temporal and spatial proximity."
        })

    return alerts
