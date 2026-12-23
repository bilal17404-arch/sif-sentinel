from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import AppSetting, AuditLog
from ..schemas import AppSettingResponse, AppSettingUpdate

router = APIRouter(prefix="/settings", tags=["Application Settings"])


@router.get("", response_model=List[AppSettingResponse])
def get_settings(db: Session = Depends(get_db)):
    settings = db.query(AppSetting).all()
    return settings


@router.patch("/{key}", response_model=AppSettingResponse)
def update_setting(key: str, update: AppSettingUpdate, db: Session = Depends(get_db)):
    setting = db.query(AppSetting).filter(AppSetting.key == key).first()
    if not setting:
        raise HTTPException(status_code=404, detail="Setting key not found")

    if key == "similarity_threshold":
        try:
            val = float(update.value)
            if not (0.1 <= val <= 0.95):
                raise ValueError()
        except ValueError:
            raise HTTPException(status_code=400, detail="Threshold must be a decimal between 0.10 and 0.95")

    setting.value = update.value
    audit = AuditLog(
        entity_type="setting",
        entity_id=key,
        action="updated",
        details=f"Setting '{key}' modified to '{update.value}'."
    )
    db.add(audit)
    db.commit()
    db.refresh(setting)
    return setting


@router.get("/audit-logs", response_model=List[dict])
def get_recent_audit_logs(db: Session = Depends(get_db)):
    logs = db.query(AuditLog).order_by(AuditLog.timestamp.desc()).limit(25).all()
    return [
        {
            "id": l.id,
            "entity_type": l.entity_type,
            "entity_id": l.entity_id,
            "action": l.action,
            "timestamp": l.timestamp,
            "details": l.details
        }
        for l in logs
    ]
