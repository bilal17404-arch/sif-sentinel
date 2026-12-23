import pytest
from datetime import datetime, timezone, timedelta
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app
from app.services.seeder import seed_database_if_empty

# Use separate test database
TEST_DB_URL = "sqlite:///./test_sentinel.db"
test_engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    Base.metadata.create_all(bind=test_engine)
    db = TestingSessionLocal()
    seed_database_if_empty(db)
    db.close()
    yield
    Base.metadata.drop_all(bind=test_engine)


client = TestClient(app)


def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "TF-IDF" in data["nlp_engine"]


def test_academic_info():
    response = client.get("/api/info")
    assert response.status_code == 200
    data = response.json()
    assert "SIF Sentinel" in data["project_title"]
    assert "Inderprastha Engineering College" in data["institution"]
    assert len(data["team_members"]) == 3


def test_dashboard_summary():
    response = client.get("/api/dashboard/summary")
    assert response.status_code == 200
    data = response.json()
    assert data["total_reports"] >= 16
    assert data["open_incidents"] > 0
    assert data["repeated_hazard_groups"] >= 2


def test_dashboard_charts():
    response = client.get("/api/dashboard/charts")
    assert response.status_code == 200
    data = response.json()
    assert "reports_over_time" in data
    assert "category_distribution" in data
    assert "priority_distribution" in data
    assert len(data["category_distribution"]) > 0


def test_report_listing_and_filtering():
    # Filter by priority
    response = client.get("/api/reports?priority=Critical")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] > 0
    for item in data["items"]:
        assert item["priority"] == "Critical"

    # Search by equipment
    search_res = client.get("/api/reports?search=Pump%20M-03")
    assert search_res.status_code == 200
    s_data = search_res.json()
    assert s_data["total"] >= 3


def test_report_creation_and_similarity():
    now_str = datetime.now(timezone.utc).isoformat()
    new_report_payload = {
        "title": "Minor oil weeping observed from Pump M-03 casing seal",
        "location": "Building A - Compressor Hall",
        "area": "North Pump Bay 2",
        "equipment": "Pump M-03",
        "report_category": "Unsafe Condition",
        "hazard_category": "Oil or Chemical Leakage",
        "description": "Oil residue accumulating once again beneath the casing seal of Pump M-03 after recent run.",
        "observed_at": now_str,
        "priority": "High",
        "reporter_name": "Test Inspector",
        "is_anonymous": False,
        "immediate_action": "Placed absorbent pad",
        "corrective_action_suggestion": "Tighten casing bolts and schedule seal replacement"
    }

    response = client.post("/api/reports", json=new_report_payload)
    assert response.status_code == 201
    res_data = response.json()
    assert "report" in res_data
    created_id = res_data["report"]["id"]
    assert created_id.startswith("RPT-")
    # Verify similarity analysis ran and found matches
    assert "matches" in res_data
    assert len(res_data["matches"]) > 0

    first_match = res_data["matches"][0]
    assert "matching_evidence" in first_match
    evidence = first_match["matching_evidence"]
    assert evidence["shared_equipment"] == "Pump M-03"


def test_match_feedback():
    # Fetch report RPT-001 details to get an existing match id
    detail_res = client.get("/api/reports/RPT-001")
    assert detail_res.status_code == 200
    data = detail_res.json()
    assert len(data["matches"]) > 0
    match_id = data["matches"][0]["id"]

    feedback_payload = {
        "decision": "accepted",
        "notes": "Verified by safety lead during shift review."
    }
    fb_res = client.post(f"/api/matches/{match_id}/feedback", json=feedback_payload)
    assert fb_res.status_code == 200
    fb_data = fb_res.json()
    assert fb_data["reviewer_decision"] == "accepted"


def test_corrective_action_lifecycle():
    due = (datetime.now(timezone.utc) + timedelta(days=5)).isoformat()
    payload = {
        "report_id": "RPT-001",
        "description": "Install permanent containment berm around Pump M-03 bay.",
        "assigned_to": "Plant Engineering Team",
        "due_date": due,
        "priority": "High",
        "status": "Pending"
    }

    create_res = client.post("/api/actions", json=payload)
    assert create_res.status_code == 201
    act_data = create_res.json()
    action_id = act_data["id"]
    assert action_id.startswith("ACT-")

    # Update to Completed
    patch_res = client.patch(f"/api/actions/{action_id}", json={
        "status": "Completed",
        "completion_notes": "Berm constructed with epoxy sealed joints."
    })
    assert patch_res.status_code == 200
    updated_act = patch_res.json()
    assert updated_act["status"] == "Completed"
    assert updated_act["completed_at"] is not None


def test_escalation_chains():
    response = client.get("/api/escalation-chains")
    assert response.status_code == 200
    chains = response.json()
    assert len(chains) >= 2
    chn1 = next((c for c in chains if c["id"] == "CHN-001"), None)
    assert chn1 is not None
    assert chn1["equipment"] == "Pump M-03"
    assert chn1["linked_reports_count"] >= 4


def test_csv_export():
    response = client.get("/api/export/reports.csv")
    assert response.status_code == 200
    assert response.headers["content-type"] == "text/csv; charset=utf-8"
    content = response.text
    assert "Report ID,Title,Location" in content
    assert "RPT-001" in content
