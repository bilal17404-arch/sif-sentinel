from datetime import datetime, timedelta, timezone
from collections import defaultdict
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import SafetyReport, EscalationChain, CorrectiveAction, HazardMatch
from ..utils.dates import now_utc_naive, is_overdue

router = APIRouter(prefix="/analytics", tags=["Analytics & Hazard Intelligence"])


@router.get("")
def get_analytics(
    db: Session = Depends(get_db),
    days: int = Query(60, ge=7, le=365),
    report_category: Optional[str] = Query(None)
):
    now = now_utc_naive()
    cutoff = now - timedelta(days=days)

    query = db.query(SafetyReport).filter(SafetyReport.observed_at >= cutoff)
    if report_category:
        query = query.filter(SafetyReport.report_category == report_category)

    reports = query.order_by(SafetyReport.observed_at.asc()).all()

    # 1. Weekly trends
    weekly_buckets = defaultdict(lambda: {"count": 0, "high_critical": 0})
    for r in reports:
        # group by ISO year & week
        isocal = r.observed_at.isocalendar()
        week_label = f"W{isocal.week:02d} ({r.observed_at.strftime('%b %d')})"
        weekly_buckets[week_label]["count"] += 1
        if r.priority in ["High", "Critical"]:
            weekly_buckets[week_label]["high_critical"] += 1

    weekly_trends = [
        {"week": w, "total": data["count"], "high_priority": data["high_critical"]}
        for w, data in sorted(weekly_buckets.items())
    ]

    # 2. Hazard categories breakdown
    hazard_counts = defaultdict(int)
    for r in reports:
        hazard_counts[r.hazard_category] += 1
    top_hazards = sorted(
        [{"name": k, "count": v} for k, v in hazard_counts.items()],
        key=lambda x: x["count"],
        reverse=True
    )

    # 3. Equipment frequency
    equip_counts = defaultdict(int)
    for r in reports:
        eq = (r.equipment or "").strip()
        if eq and eq != "N/A":
            equip_counts[eq] += 1
    top_equipment = sorted(
        [{"name": k, "count": v} for k, v in equip_counts.items()],
        key=lambda x: x["count"],
        reverse=True
    )

    # 4. Location frequency
    loc_counts = defaultdict(int)
    for r in reports:
        loc = (r.location or "").strip()
        if loc:
            loc_counts[loc] += 1
    top_locations = sorted(
        [{"name": k, "count": v} for k, v in loc_counts.items()],
        key=lambda x: x["count"],
        reverse=True
    )

    # 5. Open vs Resolved status breakdown
    status_counts = defaultdict(int)
    for r in reports:
        status_counts[r.status] += 1

    # 6. Corrective Actions completion metrics
    actions = db.query(CorrectiveAction).all()
    total_actions = len(actions)
    completed_actions = sum(1 for a in actions if a.status == "Completed")
    overdue_actions = sum(1 for a in actions if is_overdue(a.due_date, a.status))
    in_progress = sum(1 for a in actions if a.status == "In Progress")
    pending = sum(1 for a in actions if a.status == "Pending" and not is_overdue(a.due_date, a.status))

    completion_rate = round((completed_actions / total_actions * 100), 1) if total_actions > 0 else 0.0

    # 7. Emerging hazard patterns (reports in last 14 days)
    recent_cutoff = now - timedelta(days=14)
    recent_reports = [r for r in reports if r.observed_at >= recent_cutoff]
    emerging_hazards = defaultdict(int)
    for r in recent_reports:
        emerging_hazards[r.hazard_category] += 1

    return {
        "time_window_days": days,
        "total_analyzed_reports": len(reports),
        "weekly_trends": weekly_trends,
        "top_hazards": top_hazards,
        "top_equipment": top_equipment,
        "top_locations": top_locations,
        "status_distribution": [{"name": k, "count": v} for k, v in status_counts.items()],
        "action_metrics": {
            "total_actions": total_actions,
            "completed": completed_actions,
            "overdue": overdue_actions,
            "in_progress": in_progress,
            "pending": pending,
            "completion_rate": completion_rate
        },
        "emerging_hazards": [{"name": k, "recent_count": v} for k, v in sorted(emerging_hazards.items(), key=lambda x: x[1], reverse=True)]
    }
