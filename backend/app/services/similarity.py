import re
import json
from datetime import datetime, timezone
from typing import List, Dict, Any, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sqlalchemy.orm import Session
from ..models import SafetyReport, HazardMatch, AppSetting, AuditLog

HAZARD_KEYWORDS = [
    "leak", "leakage", "leaking", "oil", "chemical", "grease", "hydraulic",
    "slippery", "slip", "trip", "fall", "spill", "wet floor", "puddle",
    "fire", "smoke", "extinguisher", "flammable", "combustible",
    "electrical", "wire", "cable", "spark", "frayed", "shock", "grounding",
    "ppe", "helmet", "gloves", "goggles", "vest", "harness", "footwear",
    "exit", "blocked", "obstruction", "emergency", "stairway", "door",
    "guardrail", "scaffold", "height", "ladder", "fall arrest",
    "vibration", "noise", "overheating", "pressure", "valve", "pump",
    "conveyor", "motor", "bearing", "corrosion", "crack", "loose",
    "housekeeping", "clutter", "trash", "debris", "lighting", "ventilation"
]

DEFAULT_SIMILARITY_THRESHOLD = 0.35


def normalize_text(text: str) -> str:
    if not text:
        return ""
    text = text.lower()
    text = re.sub(r"[^a-z0-9\-\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def extract_keywords(text: str) -> List[str]:
    normalized = normalize_text(text)
    words = set(normalized.split())
    found = []
    for kw in HAZARD_KEYWORDS:
        if " " in kw:
            if kw in normalized:
                found.append(kw)
        else:
            if kw in words:
                found.append(kw)
    return sorted(list(set(found)))


def get_configured_threshold(db: Session) -> float:
    setting = db.query(AppSetting).filter(AppSetting.key == "similarity_threshold").first()
    if setting:
        try:
            return float(setting.value)
        except ValueError:
            pass
    return DEFAULT_SIMILARITY_THRESHOLD


def build_corpus_text(report: SafetyReport) -> str:
    parts = [
        f"{report.title} {report.title}",
        report.description,
        f"{report.hazard_category} {report.hazard_category}",
        report.report_category,
        f"equipment_{report.equipment.lower().replace(' ', '_')}" if report.equipment and report.equipment != "N/A" else "",
        f"location_{report.location.lower().replace(' ', '_')}" if report.location else ""
    ]
    return " ".join([p for p in parts if p])


def compute_pairwise_matches(reports: List[SafetyReport], threshold: float = DEFAULT_SIMILARITY_THRESHOLD) -> List[Dict[str, Any]]:
    """Compute pairwise similarity across an entire list of reports in a single vectorized matrix."""
    if len(reports) < 2:
        return []

    corpuses = [build_corpus_text(r) for r in reports]
    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2),
        min_df=1,
        token_pattern=r"(?u)\b[\w-]+\b"
    )

    try:
        tfidf_matrix = vectorizer.fit_transform(corpuses)
        sim_matrix = cosine_similarity(tfidf_matrix, tfidf_matrix)
    except Exception:
        return []

    # Pre-extract keywords for each report
    keywords_by_id = {
        r.id: set(extract_keywords(f"{r.title} {r.description} {r.hazard_category}"))
        for r in reports
    }

    matches = []
    n = len(reports)
    for i in range(n):
        rep_a = reports[i]
        kw_a = keywords_by_id[rep_a.id]

        for j in range(i + 1, n):
            rep_b = reports[j]
            score = float(sim_matrix[i, j])
            kw_b = keywords_by_id[rep_b.id]
            shared_kw = sorted(list(kw_a.intersection(kw_b)))

            same_equipment = False
            shared_eq_val = None
            if (
                rep_a.equipment
                and rep_b.equipment
                and rep_a.equipment != "N/A"
                and rep_b.equipment != "N/A"
                and rep_a.equipment.strip().lower() == rep_b.equipment.strip().lower()
            ):
                same_equipment = True
                shared_eq_val = rep_a.equipment.strip()

            same_location = (rep_a.location.strip().lower() == rep_b.location.strip().lower())
            same_hazard_category = (rep_a.hazard_category.strip().lower() == rep_b.hazard_category.strip().lower())
            same_report_category = (rep_a.report_category.strip().lower() == rep_b.report_category.strip().lower())

            time_diff = abs((rep_a.observed_at - rep_b.observed_at).total_seconds())
            day_interval = int(time_diff // 86400)

            composite_score = score
            if same_equipment and same_hazard_category:
                composite_score = min(1.0, composite_score + 0.15)
            elif same_equipment:
                composite_score = min(1.0, composite_score + 0.10)

            if composite_score >= threshold or (same_equipment and len(shared_kw) >= 1):
                explanation_parts = []
                if same_equipment:
                    explanation_parts.append(f"Shared equipment identifier '{shared_eq_val}'")
                if shared_kw:
                    explanation_parts.append(f"Common hazard terms: {', '.join(shared_kw[:4])}")
                if same_location:
                    explanation_parts.append(f"Identical location '{rep_b.location}'")
                if same_hazard_category:
                    explanation_parts.append(f"Matching hazard classification '{rep_b.hazard_category}'")
                explanation_parts.append(f"Observed {day_interval} day(s) apart")

                summary_text = (
                    f"Candidate match identified (Prototype TF-IDF similarity score: {composite_score:.2f}). "
                    + "; ".join(explanation_parts) + ". Requires safety reviewer validation."
                )

                evidence = {
                    "similarity_score": round(composite_score, 3),
                    "text_similarity": round(score, 3),
                    "shared_hazard_keywords": shared_kw,
                    "shared_equipment": shared_eq_val,
                    "shared_location": same_location,
                    "shared_hazard_category": same_hazard_category,
                    "shared_report_category": same_report_category,
                    "day_interval": day_interval,
                    "explanation_summary": summary_text
                }

                matches.append({
                    "source_report_id": rep_a.id,
                    "matched_report_id": rep_b.id,
                    "similarity_score": round(composite_score, 3),
                    "matching_evidence": evidence,
                    "source_report": rep_a,
                    "matched_report": rep_b
                })

    return matches


def compute_matches_for_report(
    new_report: SafetyReport,
    historical_reports: List[SafetyReport],
    threshold: float = DEFAULT_SIMILARITY_THRESHOLD
) -> List[Dict[str, Any]]:
    """Compute similarity between single new_report and historical_reports."""
    all_reports = [new_report] + [r for r in historical_reports if r.id != new_report.id]
    all_matches = compute_pairwise_matches(all_reports, threshold=threshold)

    # Filter to only matches involving new_report
    results = []
    for m in all_matches:
        if m["source_report_id"] == new_report.id:
            results.append({
                "source_report_id": new_report.id,
                "matched_report_id": m["matched_report_id"],
                "similarity_score": m["similarity_score"],
                "matching_evidence": m["matching_evidence"],
                "matched_report": m["matched_report"]
            })
        elif m["matched_report_id"] == new_report.id:
            results.append({
                "source_report_id": new_report.id,
                "matched_report_id": m["source_report_id"],
                "similarity_score": m["similarity_score"],
                "matching_evidence": m["matching_evidence"],
                "matched_report": m["source_report"]
            })

    results.sort(key=lambda x: x["similarity_score"], reverse=True)
    return results


def analyze_and_persist_matches_for_report(db: Session, report: SafetyReport) -> List[HazardMatch]:
    threshold = get_configured_threshold(db)
    historical_reports = db.query(SafetyReport).filter(SafetyReport.id != report.id).all()
    candidate_matches = compute_matches_for_report(report, historical_reports, threshold)

    persisted_matches = []
    for cand in candidate_matches:
        existing = db.query(HazardMatch).filter(
            ((HazardMatch.source_report_id == report.id) & (HazardMatch.matched_report_id == cand["matched_report_id"]))
            | ((HazardMatch.source_report_id == cand["matched_report_id"]) & (HazardMatch.matched_report_id == report.id))
        ).first()

        if not existing:
            match_obj = HazardMatch(
                source_report_id=report.id,
                matched_report_id=cand["matched_report_id"],
                similarity_score=cand["similarity_score"],
                reviewer_decision="pending",
                created_at=datetime.now(timezone.utc)
            )
            match_obj.matching_evidence = cand["matching_evidence"]
            db.add(match_obj)
            persisted_matches.append(match_obj)
        else:
            persisted_matches.append(existing)

    db.commit()
    return persisted_matches
