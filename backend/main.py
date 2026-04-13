"""
ECO/ECR Change Management Tracker - Backend API
Real-time dashboard for engineering change order tracking.
Author: Venu Garlapati
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import uuid
import random

app = FastAPI(
    title="ECO/ECR Change Tracker API",
    description="Real-time engineering change order tracking for Teamcenter PLM",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────
# Mock Data Generator
# ─────────────────────────────────────────────
def generate_mock_eco_data():
    """Generate realistic ECO/ECR change order data."""
    statuses = ["Draft", "In Review", "Approved", "Rejected", "Implemented", "Cancelled"]
    priorities = ["Critical", "High", "Medium", "Low"]
    programs = ["CNH-TRACTOR-X1", "CNH-COMBINE-H2", "IVECO-DAILY-V3", "IVECO-STRALIS-F4"]
    engineers = ["Rajesh Kumar", "Priya Sharma", "Mohammed Ali", "Sarah Johnson", "Wei Zhang"]
    change_types = ["Design Change", "Process Change", "Material Change", "Supplier Change", "Documentation"]

    ecos = []
    base_date = datetime.now()

    for i in range(1, 26):
        status = random.choice(statuses)
        created_days_ago = random.randint(1, 60)
        created_date = base_date - timedelta(days=created_days_ago)

        # Calculate SLA based on priority
        priority = random.choice(priorities)
        sla_days = {"Critical": 3, "High": 7, "Medium": 14, "Low": 30}[priority]
        due_date = created_date + timedelta(days=sla_days)
        is_overdue = due_date < base_date and status not in ["Approved", "Implemented", "Rejected", "Cancelled"]

        ecos.append({
            "eco_id": f"ECO-2025-{str(i).zfill(4)}",
            "title": f"Engineering Change — {random.choice(change_types)} #{i}",
            "status": status,
            "priority": priority,
            "program": random.choice(programs),
            "initiated_by": random.choice(engineers),
            "assigned_to": random.choice(engineers),
            "change_type": random.choice(change_types),
            "affected_parts": random.randint(1, 25),
            "created_date": created_date.isoformat(),
            "due_date": due_date.isoformat(),
            "last_updated": (base_date - timedelta(hours=random.randint(1, 48))).isoformat(),
            "is_overdue": is_overdue,
            "description": f"Change request #{i} affecting production configuration items",
            "approval_stage": random.choice(["Engineering Review", "Quality Review", "Program Manager", "CCB Approval"]) if status == "In Review" else None,
            "cycle_time_days": created_days_ago if status in ["Approved", "Implemented"] else None
        })

    return ecos


# Initialize mock data
ECO_DATA = generate_mock_eco_data()


# ─────────────────────────────────────────────
# Models
# ─────────────────────────────────────────────
class ECOCreate(BaseModel):
    title: str
    priority: str
    program: str
    change_type: str
    description: str
    affected_parts: int
    assigned_to: str


# ─────────────────────────────────────────────
# API Routes
# ─────────────────────────────────────────────
@app.get("/")
async def root():
    return {"message": "ECO/ECR Change Tracker API", "version": "1.0.0"}


@app.get("/api/ecos")
async def get_all_ecos(
    status: Optional[str] = None,
    priority: Optional[str] = None,
    program: Optional[str] = None
):
    """Get all ECOs with optional filters."""
    data = ECO_DATA.copy()
    if status:
        data = [e for e in data if e["status"].lower() == status.lower()]
    if priority:
        data = [e for e in data if e["priority"].lower() == priority.lower()]
    if program:
        data = [e for e in data if e["program"] == program]
    return {"ecos": data, "total": len(data)}


@app.get("/api/ecos/{eco_id}")
async def get_eco(eco_id: str):
    """Get single ECO by ID."""
    eco = next((e for e in ECO_DATA if e["eco_id"] == eco_id), None)
    if not eco:
        raise HTTPException(status_code=404, detail="ECO not found")
    return eco


@app.get("/api/dashboard")
async def get_dashboard():
    """Get dashboard summary statistics."""
    total = len(ECO_DATA)
    by_status = {}
    for eco in ECO_DATA:
        by_status[eco["status"]] = by_status.get(eco["status"], 0) + 1

    overdue = [e for e in ECO_DATA if e["is_overdue"]]
    critical = [e for e in ECO_DATA if e["priority"] == "Critical" and e["status"] not in ["Approved", "Implemented", "Rejected"]]

    # Average cycle time for completed ECOs
    completed = [e for e in ECO_DATA if e["cycle_time_days"] is not None]
    avg_cycle = sum(e["cycle_time_days"] for e in completed) / max(len(completed), 1)

    # By program
    by_program = {}
    for eco in ECO_DATA:
        by_program[eco["program"]] = by_program.get(eco["program"], 0) + 1

    return {
        "total_ecos": total,
        "by_status": by_status,
        "overdue_count": len(overdue),
        "critical_open": len(critical),
        "avg_cycle_time_days": round(avg_cycle, 1),
        "by_program": by_program,
        "overdue_ecos": overdue[:5],
        "recent_ecos": sorted(ECO_DATA, key=lambda x: x["last_updated"], reverse=True)[:5]
    }


@app.post("/api/ecos")
async def create_eco(eco: ECOCreate):
    """Create a new ECO."""
    new_eco = {
        "eco_id": f"ECO-2025-{str(len(ECO_DATA) + 1).zfill(4)}",
        "title": eco.title,
        "status": "Draft",
        "priority": eco.priority,
        "program": eco.program,
        "change_type": eco.change_type,
        "description": eco.description,
        "affected_parts": eco.affected_parts,
        "assigned_to": eco.assigned_to,
        "initiated_by": "Current User",
        "created_date": datetime.now().isoformat(),
        "due_date": (datetime.now() + timedelta(days=14)).isoformat(),
        "last_updated": datetime.now().isoformat(),
        "is_overdue": False,
        "approval_stage": None,
        "cycle_time_days": None
    }
    ECO_DATA.append(new_eco)
    return new_eco


@app.patch("/api/ecos/{eco_id}/status")
async def update_eco_status(eco_id: str, status: str):
    """Update ECO status."""
    eco = next((e for e in ECO_DATA if e["eco_id"] == eco_id), None)
    if not eco:
        raise HTTPException(status_code=404, detail="ECO not found")
    eco["status"] = status
    eco["last_updated"] = datetime.now().isoformat()
    return eco


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)
