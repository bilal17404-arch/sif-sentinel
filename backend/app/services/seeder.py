from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from ..models import (
    SafetyReport,
    HazardMatch,
    EscalationChain,
    ChainReport,
    CorrectiveAction,
    AppSetting,
    AuditLog,
)
from .similarity import compute_matches_for_report, compute_pairwise_matches, get_configured_threshold


def seed_database_if_empty(db: Session):
    """Seed synthetic sample data only if safety_reports table is empty."""
    existing_count = db.query(SafetyReport).count()
    if existing_count > 0:
        return

    now = datetime.now(timezone.utc)

    # 1. Default Settings
    settings = [
        AppSetting(
            key="similarity_threshold",
            value="0.35",
            description="Prototype TF-IDF cosine similarity cutoff threshold for candidate hazard matching."
        ),
        AppSetting(
            key="auto_chain_evaluation",
            value="true",
            description="Enable automatic escalation chain grouping recommendations."
        )
    ]
    for s in settings:
        if not db.query(AppSetting).filter(AppSetting.key == s.key).first():
            db.add(s)

    # 2. 16 Realistic Industrial Safety Reports (spanning past 30 days)
    sample_reports = [
        # Pump M-03 Oil / Slippery Sequence (Repeated Hazard Chain)
        SafetyReport(
            id="RPT-001",
            title="Hydraulic oil leak observed around Pump M-03 base",
            location="Building A - Compressor Hall",
            area="North Pump Bay 2",
            equipment="Pump M-03",
            report_category="Unsafe Condition",
            hazard_category="Oil or Chemical Leakage",
            description="During morning walkthrough, noticed hydraulic oil slowly leaking from the shaft packing seal of Pump M-03. Small puddle forming on concrete foundation.",
            observed_at=now - timedelta(days=22),
            created_at=now - timedelta(days=22),
            priority="Medium",
            status="Action Assigned",
            reporter_name="Rajesh Sharma (Shift Supervisor)",
            is_anonymous=False,
            immediate_action="Wiped surface oil and placed drip pan under flange.",
            corrective_action_suggestion="Inspect mechanical seal and repack shaft before next batch run.",
            is_synthetic=True,
        ),
        SafetyReport(
            id="RPT-002",
            title="Slippery floor hazard adjacent to Pump M-03 walkway",
            location="Building A - Compressor Hall",
            area="North Pump Bay 2",
            equipment="Pump M-03",
            report_category="Unsafe Condition",
            hazard_category="Slippery Surface",
            description="Operator slipped slightly while carrying tooling past Pump M-03. Floor tile covered in oily film tracking from the pump base into pedestrian aisle.",
            observed_at=now - timedelta(days=18),
            created_at=now - timedelta(days=18),
            priority="High",
            status="Under Review",
            reporter_name="Anonymous Reporter",
            is_anonymous=True,
            immediate_action="Marked area with yellow caution wet floor cones.",
            corrective_action_suggestion="Apply non-skid degreaser and install absorbent mats along walkways.",
            is_synthetic=True,
        ),
        SafetyReport(
            id="RPT-003",
            title="Fresh oil pooling around Pump M-03 motor housing",
            location="Building A - Compressor Hall",
            area="North Pump Bay 2",
            equipment="Pump M-03",
            report_category="Unsafe Condition",
            hazard_category="Oil or Chemical Leakage",
            description="Second recurrence of oil accumulation near Pump M-03. Drip pan overflowed and fresh lubricating oil has pooled beneath the motor baseplate.",
            observed_at=now - timedelta(days=14),
            created_at=now - timedelta(days=14),
            priority="Critical",
            status="Under Review",
            reporter_name="Vikas Verma (Mechanical Tech)",
            is_anonymous=False,
            immediate_action="Emptied drip pan and isolated auxiliary lube valve.",
            corrective_action_suggestion="Immediate overhaul of Pump M-03 seal assembly and secondary containment tray.",
            is_synthetic=True,
        ),
        SafetyReport(
            id="RPT-004",
            title="Near-miss: Operator slipped on residual oil slick near Pump M-03",
            location="Building A - Compressor Hall",
            area="North Pump Bay 2",
            equipment="Pump M-03",
            report_category="Near Miss",
            hazard_category="Slippery Surface",
            description="Contract technician lost balance on oily patch near Pump M-03. Grabbed handrail preventing full fall. High risk of serious injury on concrete surface.",
            observed_at=now - timedelta(days=9),
            created_at=now - timedelta(days=9),
            priority="Critical",
            status="Open",
            reporter_name="Sunil Kumar (Safety Auditor)",
            is_anonymous=False,
            immediate_action="Halted non-essential traffic in North Pump Bay 2 aisle.",
            corrective_action_suggestion="Mandatory lockout/tagout for Pump M-03 until seal repair is signed off.",
            is_synthetic=True,
        ),

        # Blocked Emergency Exits (Repeated Hazard)
        SafetyReport(
            id="RPT-005",
            title="Wooden pallets blocking East emergency fire exit door",
            location="Warehouse 2 - Logistics Hub",
            area="East Loading Bay Gate 4",
            equipment="N/A",
            report_category="Unsafe Condition",
            hazard_category="Blocked Emergency Exit",
            description="Stack of 12 unbanded wooden shipping pallets placed directly across the push-bar exit door of Stairwell 3, obstructing emergency egress route.",
            observed_at=now - timedelta(days=25),
            created_at=now - timedelta(days=25),
            priority="High",
            status="Resolved",
            reporter_name="Pooja Mehta (Logistics Officer)",
            is_anonymous=False,
            immediate_action="Forklift operator relocated pallets to designated staging zone.",
            corrective_action_suggestion="Paint yellow diagonal keep-clear floor markings in front of all fire exits.",
            is_synthetic=True,
        ),
        SafetyReport(
            id="RPT-006",
            title="Staged inventory boxes obstructing fire exit corridor",
            location="Warehouse 2 - Logistics Hub",
            area="East Loading Bay Corridor",
            equipment="N/A",
            report_category="Unsafe Condition",
            hazard_category="Blocked Emergency Exit",
            description="Temporary carton storage spillover has narrowed the emergency exit hallway to less than 0.8 meters. Fire door cannot swing fully open.",
            observed_at=now - timedelta(days=12),
            created_at=now - timedelta(days=12),
            priority="High",
            status="Action Assigned",
            reporter_name="Anonymous Reporter",
            is_anonymous=True,
            immediate_action="Cleared center path for minimal clearance.",
            corrective_action_suggestion="Establish physical bollards prohibiting storage within 2 meters of exit doors.",
            is_synthetic=True,
        ),

        # Missing PPE / Unsafe Act
        SafetyReport(
            id="RPT-007",
            title="Contractor grinding metal without face shield or safety glasses",
            location="Fabrication Workshop",
            area="Welding Bay 5",
            equipment="Angle Grinder AG-12",
            report_category="Unsafe Act",
            hazard_category="Missing Personal Protective Equipment",
            description="Subcontractor observed performing heavy bevelling on steel pipe with handheld angle grinder without eye protection or full-face shield. Sparks flying across walkway.",
            observed_at=now - timedelta(days=17),
            created_at=now - timedelta(days=17),
            priority="High",
            status="Resolved",
            reporter_name="Arun Yadav (HSE Officer)",
            is_anonymous=False,
            immediate_action="Stopped work immediately and issued ANSI Z87.1 face shield.",
            corrective_action_suggestion="Mandatory pre-shift PPE toolbox talk for all third-party contractor crews.",
            is_synthetic=True,
        ),
        SafetyReport(
            id="RPT-008",
            title="Chemical handling without nitrile gloves and chemical splash apron",
            location="Chemical Storage Yard",
            area="Drum Decanting Pad",
            equipment="Decanting Pump DP-01",
            report_category="Unsafe Act",
            hazard_category="Missing Personal Protective Equipment",
            description="Worker dispensing caustic soda solution wearing ordinary cotton work gloves instead of rated chemical nitrile gloves and rubber apron.",
            observed_at=now - timedelta(days=7),
            created_at=now - timedelta(days=7),
            priority="Medium",
            status="Under Review",
            reporter_name="Dr. Anil Kapoor (Process Chemist)",
            is_anonymous=False,
            immediate_action="Halted decanting and provided correct chemical protective apron and gloves.",
            corrective_action_suggestion="Restock PPE cabinet adjacent to drum transfer station with chemical gear.",
            is_synthetic=True,
        ),

        # Electrical Hazard
        SafetyReport(
            id="RPT-009",
            title="Frayed 415V power conduit exposing live copper conductors",
            location="Manufacturing Plant 1",
            area="Stamping Press Line 3",
            equipment="Press SP-04",
            report_category="Unsafe Condition",
            hazard_category="Electrical Hazard",
            description="Flexible conduit supplying primary 415V feed to Press SP-04 has severe abrasion damage from pallet truck contact. Inner wire insulation breached.",
            observed_at=now - timedelta(days=19),
            created_at=now - timedelta(days=19),
            priority="Critical",
            status="Action Assigned",
            reporter_name="Ramesh Chand (Electrical Lead)",
            is_anonymous=False,
            immediate_action="Tripped breaker at Substation DB-4 and locked out power supply.",
            corrective_action_suggestion="Reroute cable overhead via steel tray away from mobile equipment traffic.",
            is_synthetic=True,
        ),
        SafetyReport(
            id="RPT-010",
            title="Water dripping onto open 3-phase junction box",
            location="Utility Building",
            area="Cooling Water Pumphouse",
            equipment="Distribution Panel DP-2",
            report_category="Unsafe Condition",
            hazard_category="Electrical Hazard",
            description="Condensate from overhead chilled water piping dripping onto enclosure seam of 415V distribution panel DP-2. Enclosure cover missing sealing gasket.",
            observed_at=now - timedelta(days=5),
            created_at=now - timedelta(days=5),
            priority="High",
            status="Open",
            reporter_name="Deepak Joshi (Maintenance Tech)",
            is_anonymous=False,
            immediate_action="Covered panel top with waterproof heavy-duty tarp.",
            corrective_action_suggestion="Repair pipe lagging insulation and replace weatherproof gasket on panel door.",
            is_synthetic=True,
        ),

        # Housekeeping & Working at Height
        SafetyReport(
            id="RPT-011",
            title="Unsecured scaffolding plank on Level 3 pipe rack maintenance",
            location="Refining Unit 4",
            area="Pipe Rack Overhead A-12",
            equipment="Scaffold Tower SC-08",
            report_category="Unsafe Condition",
            hazard_category="Working at Height",
            description="Wooden scaffolding toe-board and one walkboard unsecured on 8-meter elevated work platform. High risk of plank displacement or tools falling on workers below.",
            observed_at=now - timedelta(days=15),
            created_at=now - timedelta(days=15),
            priority="Critical",
            status="Resolved",
            reporter_name="Harish Rawat (Safety Inspector)",
            is_anonymous=False,
            immediate_action="Red-tagged scaffold tower prohibiting access.",
            corrective_action_suggestion="Retrain scaffold erection crew on mandatory toe-board clamping standards.",
            is_synthetic=True,
        ),
        SafetyReport(
            id="RPT-012",
            title="Worker on stepladder overreaching without harness near open edge",
            location="Warehouse 1 - High Bay",
            area="Racking Bay 14 Mezzanine",
            equipment="A-Frame Ladder L-06",
            report_category="Unsafe Act",
            hazard_category="Working at Height",
            description="Maintenance tech standing on top rung of 3-meter stepladder reaching across edge barrier without safety harness anchor or fall protection.",
            observed_at=now - timedelta(days=4),
            created_at=now - timedelta(days=4),
            priority="High",
            status="Under Review",
            reporter_name="Anonymous Reporter",
            is_anonymous=True,
            immediate_action="Instructed worker to descend and mobilize scissor lift instead.",
            corrective_action_suggestion="Enforce ban on portable ladders on elevated mezzanines; provide scissor lift.",
            is_synthetic=True,
        ),

        # Housekeeping Issue
        SafetyReport(
            id="RPT-013",
            title="Oil saturated rags and packaging debris left behind conveyor drive",
            location="Packaging Hall",
            area="Main Packing Line 2",
            equipment="Conveyor Belt C-1",
            report_category="Unsafe Condition",
            hazard_category="Housekeeping Issue",
            description="Pile of oily cotton rags and discarded cardboard boxes accumulated beneath conveyor drive motor C-1. Severe spontaneous combustion and fire hazard.",
            observed_at=now - timedelta(days=11),
            created_at=now - timedelta(days=11),
            priority="Medium",
            status="Resolved",
            reporter_name="Kavita Rao (Housekeeping Lead)",
            is_anonymous=False,
            immediate_action="Disposed of oily rags into airtight metal flammables receptacle.",
            corrective_action_suggestion="Provide dedicated self-closing oily waste bin beside packing conveyors.",
            is_synthetic=True,
        ),

        # Equipment Damage & False-positive demonstration (Similar location, different hazard)
        SafetyReport(
            id="RPT-014",
            title="Cooling fan guard dented and rubbing on impeller blade",
            location="Building A - Compressor Hall",
            area="Compressor Station 1",
            equipment="Air Compressor AC-01",
            report_category="Unsafe Condition",
            hazard_category="Equipment Damage",
            description="Protective wire mesh guard on compressor cooling fan deformed inwards, causing metallic scraping noise against rotating blades. Possible projectile risk.",
            observed_at=now - timedelta(days=6),
            created_at=now - timedelta(days=6),
            priority="Medium",
            status="Open",
            reporter_name="Gaurav Singh (Operator)",
            is_anonymous=False,
            immediate_action="Shut down Compressor AC-01 and switched load to Standby Unit AC-02.",
            corrective_action_suggestion="Remove deformed cage, straighten structural ribs, and reinstall clearance spacer.",
            is_synthetic=True,
        ),
        SafetyReport(
            id="RPT-015",
            title="Emergency eyewash station inspection tag expired by 4 months",
            location="Chemical Storage Yard",
            area="Decanting Pad North",
            equipment="Eyewash EW-03",
            report_category="Other Observation",
            hazard_category="Fire or Emergency Access",
            description="Routine monthly inspection tag on eyewash EW-03 last stamped 120 days ago. Valve was stiff upon test actuation and flow rate substandard.",
            observed_at=now - timedelta(days=3),
            created_at=now - timedelta(days=3),
            priority="Medium",
            status="Open",
            reporter_name="Sneha Patil (Quality Lead)",
            is_anonymous=False,
            immediate_action="Flushed line for 5 minutes until water cleared.",
            corrective_action_suggestion="Assign weekly preventive check schedule with digital QR verification.",
            is_synthetic=True,
        ),
        SafetyReport(
            id="RPT-016",
            title="Near-miss: Forklift reversed into pedestrian crosswalk without horn",
            location="Warehouse 2 - Logistics Hub",
            area="Central Crosswalk B",
            equipment="Forklift FL-04",
            report_category="Near Miss",
            hazard_category="Other",
            description="Forklift FL-04 backed out from aisle 6 into pedestrian walkway without sounding horn or slowing down. Pedestrian had to jump backward to avoid collision.",
            observed_at=now - timedelta(days=2),
            created_at=now - timedelta(days=2),
            priority="High",
            status="Open",
            reporter_name="Manish Tiwari (Logistics Staff)",
            is_anonymous=False,
            immediate_action="Spoke with forklift operator regarding blind spot rules.",
            corrective_action_suggestion="Install blue pedestrian spotlight and motion sensor warning chimes on all warehouse intersections.",
            is_synthetic=True,
        ),
    ]

    for rep in sample_reports:
        db.add(rep)
    db.commit()

    # 3. Create Escalation Chains (Connecting Repeated Hazards)
    chain1 = EscalationChain(
        id="CHN-001",
        title="Recurring Oil Leakage & Slip Hazard Pattern — Pump M-03",
        location="Building A - Compressor Hall",
        equipment="Pump M-03",
        review_status="Under Investigation",
        assigned_reviewer="Ms. Jaya Mishra",
        notes="High-risk cluster of 4 sequential reports over 14 days involving mechanical seal breakdown, oil spread onto aisle floor, and a near-miss slip incident.",
        created_at=now - timedelta(days=14),
        updated_at=now - timedelta(days=2),
    )
    db.add(chain1)

    chain2 = EscalationChain(
        id="CHN-002",
        title="Repeated Egress Obstruction — East Emergency Fire Exits",
        location="Warehouse 2 - Logistics Hub",
        equipment="N/A",
        review_status="Mitigation In Progress",
        assigned_reviewer="Aditya Gupta",
        notes="Multiple occurrences of shipping pallets and cardboard stock staged in emergency egress routes.",
        created_at=now - timedelta(days=12),
        updated_at=now - timedelta(days=3),
    )
    db.add(chain2)
    db.commit()

    # Link chain reports in chronological order
    chain_links = [
        # Chain 1 links (RPT-001, RPT-002, RPT-003, RPT-004)
        ChainReport(chain_id="CHN-001", report_id="RPT-001", order_index=1),
        ChainReport(chain_id="CHN-001", report_id="RPT-002", order_index=2),
        ChainReport(chain_id="CHN-001", report_id="RPT-003", order_index=3),
        ChainReport(chain_id="CHN-001", report_id="RPT-004", order_index=4),
        # Chain 2 links (RPT-005, RPT-006)
        ChainReport(chain_id="CHN-002", report_id="RPT-005", order_index=1),
        ChainReport(chain_id="CHN-002", report_id="RPT-006", order_index=2),
    ]
    for cl in chain_links:
        db.add(cl)
    db.commit()

    # 4. Generate Similarity Matches for the seed dataset using single-pass matrix vectorization
    all_reports = db.query(SafetyReport).all()
    threshold = get_configured_threshold(db)
    pairwise_matches = compute_pairwise_matches(all_reports, threshold=threshold)

    for m in pairwise_matches:
        rep_a_id = m["source_report_id"]
        rep_b_id = m["matched_report_id"]

        # Pre-populate reviewer decisions for realistic demo
        decision = "pending"
        reviewer_notes = None
        if rep_a_id in ["RPT-001", "RPT-002", "RPT-003", "RPT-004"] and rep_b_id in ["RPT-001", "RPT-002", "RPT-003", "RPT-004"]:
            decision = "accepted"
            reviewer_notes = "Confirmed related recurring oil seal failure and slip hazard on Pump M-03."
        elif rep_a_id in ["RPT-005", "RPT-006"] and rep_b_id in ["RPT-005", "RPT-006"]:
            decision = "accepted"
            reviewer_notes = "Confirmed recurring exit doorway blockage pattern in Warehouse 2."
        elif (m["matching_evidence"]["shared_location"]) and not (m["matching_evidence"]["shared_equipment"]):
            decision = "rejected"
            reviewer_notes = "Different equipment and root causes despite sharing building location."

        match_rec = HazardMatch(
            source_report_id=rep_a_id,
            matched_report_id=rep_b_id,
            similarity_score=m["similarity_score"],
            reviewer_decision=decision,
            reviewer_notes=reviewer_notes,
            created_at=m["source_report"].created_at,
        )
        match_rec.matching_evidence = m["matching_evidence"]
        db.add(match_rec)
    db.commit()

    # 5. Corrective Actions (Various statuses including Overdue, In Progress, Completed, Pending)
    actions = [
        CorrectiveAction(
            id="ACT-001",
            report_id="RPT-001",
            chain_id="CHN-001",
            description="Replace defective shaft mechanical seal on Pump M-03 and install stainless steel containment pan.",
            assigned_to="Mechanical Reliability Team (Lead: Vikas Verma)",
            due_date=now - timedelta(days=2),  # Past due => Overdue
            priority="Critical",
            status="In Progress",
            completion_notes="New seal kit ordered from vendor; waiting on delivery.",
            created_at=now - timedelta(days=20),
        ),
        CorrectiveAction(
            id="ACT-002",
            report_id="RPT-002",
            chain_id="CHN-001",
            description="Deep clean and degrease North Pump Bay floor and apply high-traction non-skid resin coating.",
            assigned_to="Industrial Hygiene Services",
            due_date=now + timedelta(days=3),
            priority="High",
            status="Pending",
            completion_notes=None,
            created_at=now - timedelta(days=17),
        ),
        CorrectiveAction(
            id="ACT-003",
            report_id="RPT-005",
            chain_id="CHN-002",
            description="Paint OSHA compliant 1-meter yellow hatched keep-clear perimeter around Warehouse 2 fire exits.",
            assigned_to="Facilities Maintenance (Abu Bilal)",
            due_date=now - timedelta(days=5),
            priority="High",
            status="Completed",
            completion_notes="Striping completed and verified clear during safety walk on Oct 25.",
            created_at=now - timedelta(days=24),
            completed_at=now - timedelta(days=6),
        ),
        CorrectiveAction(
            id="ACT-004",
            report_id="RPT-009",
            chain_id=None,
            description="Replace damaged 415V cable assembly with armored tray conduit for Stamping Press SP-04.",
            assigned_to="Electrical Maintenance (Ramesh Chand)",
            due_date=now + timedelta(days=2),
            priority="Critical",
            status="In Progress",
            completion_notes="Old line disconnected; new conduit currently being pulled through cable ladder.",
            created_at=now - timedelta(days=18),
        ),
        CorrectiveAction(
            id="ACT-005",
            report_id="RPT-007",
            chain_id=None,
            description="Conduct hot work and eye protection safety stand-down for all third-party workshop contractors.",
            assigned_to="EHS Training Division (Abhinay Chaudhary)",
            due_date=now - timedelta(days=8),
            priority="High",
            status="Completed",
            completion_notes="Conducted training for 32 technicians; sign-in logs archived in EHS portal.",
            created_at=now - timedelta(days=16),
            completed_at=now - timedelta(days=10),
        ),
        CorrectiveAction(
            id="ACT-006",
            report_id="RPT-016",
            chain_id=None,
            description="Install high-intensity blue safety spotlight and pedestrian warning beacon on Forklift FL-04.",
            assigned_to="Logistics Equipment Engineering",
            due_date=now + timedelta(days=6),
            priority="Medium",
            status="Pending",
            completion_notes=None,
            created_at=now - timedelta(days=2),
        ),
    ]

    for act in actions:
        db.add(act)
    db.commit()

    # 6. Initial Audit Logs
    audit_entries = [
        AuditLog(entity_type="system", entity_id="SEED-INIT", action="database_seeded", timestamp=now - timedelta(days=30), details="System initialized with synthetic industrial baseline records."),
        AuditLog(entity_type="chain", entity_id="CHN-001", action="chain_created", timestamp=now - timedelta(days=14), details="Escalation chain created for Pump M-03 repeated oil leak observation pattern."),
        AuditLog(entity_type="action", entity_id="ACT-003", action="action_completed", timestamp=now - timedelta(days=6), details="Emergency exit floor striping marked completed."),
    ]
    for a in audit_entries:
        db.add(a)
    db.commit()
