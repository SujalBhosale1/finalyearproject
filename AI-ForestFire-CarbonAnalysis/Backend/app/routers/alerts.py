from typing import List, Optional
from datetime import datetime, timezone
from bson import ObjectId
from pydantic import BaseModel, Field
from fastapi import APIRouter, HTTPException, Query
from database.connection import get_database
from alerts.notifier import AlertNotifier

router = APIRouter(prefix="/api/v1/alerts", tags=["Emergency Alerts System"])


class TestAlertRequest(BaseModel):
    severity: str = Field("High", description="Severity: Low, Medium, High, Critical")
    message: str = Field("Test fire alert triggered manually from dashboard", description="Alert notification text")


def fix_mongo_id(doc: dict) -> dict:
    if not doc:
        return doc
    if "_id" in doc:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
    for key, value in list(doc.items()):
        if isinstance(value, datetime):
            doc[key] = value.isoformat()
        elif isinstance(value, dict):
            doc[key] = fix_mongo_id(value)
    return doc


@router.get("", response_model=List[dict])
async def list_alerts(
    severity: Optional[str] = Query(None),
    resolved: Optional[bool] = Query(None),
    limit: int = Query(20, ge=1, le=100),
    skip: int = Query(0, ge=0)
):
    """
    Retrieves system emergency alert notifications from MongoDB.
    """
    db = get_database()
    if db is None:
        return []

    query = {}
    if severity:
        query["severity"] = severity.capitalize()
    if resolved is not None:
        query["resolved"] = resolved

    cursor = db["alerts"].find(query).sort("timestamp", -1).skip(skip).limit(limit)
    alerts = []
    async for doc in cursor:
        alerts.append(fix_mongo_id(doc))

    return alerts


@router.patch("/{alert_id}/resolve", response_model=dict)
async def resolve_alert(alert_id: str):
    """
    Marks an active emergency alert as resolved.
    """
    db = get_database()
    if db is None:
        raise HTTPException(status_code=503, detail="Database connection unavailable.")

    try:
        obj_id = ObjectId(alert_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid alert ID format.")

    result = await db["alerts"].update_one(
        {"_id": obj_id},
        {"$set": {"resolved": True, "resolved_at": datetime.now(timezone.utc)}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Alert record not found.")

    return {
        "status": "success",
        "message": f"Alert {alert_id} has been marked as resolved.",
        "alert_id": alert_id
    }


@router.post("/trigger-test", response_model=dict)
async def trigger_test_alert(req: TestAlertRequest):
    """
    Triggers a manual test emergency alert notification via mock SMS/Email channels.
    """
    dummy_detection_id = f"test_{int(datetime.now(timezone.utc).timestamp())}"
    channels = await AlertNotifier.send_system_alert(
        detection_id=dummy_detection_id,
        severity=req.severity,
        message=req.message
    )

    alert_record = {
        "detection_id": dummy_detection_id,
        "severity": req.severity.capitalize(),
        "channels_sent": channels,
        "message": req.message,
        "timestamp": datetime.now(timezone.utc),
        "resolved": False
    }

    db = get_database()
    alert_id = None
    if db is not None:
        res = await db["alerts"].insert_one(alert_record)
        alert_id = str(res.inserted_id)

    return {
        "status": "success",
        "alert_id": alert_id,
        "channels_sent": channels,
        "details": fix_mongo_id(alert_record)
    }
