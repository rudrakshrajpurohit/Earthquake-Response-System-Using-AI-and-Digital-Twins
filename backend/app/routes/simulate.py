from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(tags=["simulate"])

class SimulationRequest(BaseModel):
    latitude: float
    longitude: float
    magnitude: float
    depth: float

class SimulationResponse(BaseModel):
    risk_level: str
    affected_radius: float
    suggested_actions: list[str]

@router.post("/simulate", response_model=SimulationResponse)
async def simulate_disaster(request: SimulationRequest):
    # TODO: Replace with ML model prediction
    
    # Mock data logic based on magnitude
    if request.magnitude >= 6.0:
        risk_level = "high"
        affected_radius = request.magnitude * 2.5
        suggested_actions = [
            "Evacuate within 5km radius immediately",
            "Deploy emergency response and medical teams",
            "Alert nearby hospitals for mass casualties"
        ]
    elif request.magnitude >= 4.0:
        risk_level = "medium"
        affected_radius = request.magnitude * 1.5
        suggested_actions = [
            "Issue stay-at-home advisory",
            "Inspect infrastructure for structural damage",
            "Prepare local clinics"
        ]
    else:
        risk_level = "low"
        affected_radius = request.magnitude * 0.5
        suggested_actions = [
            "Monitor situation",
            "No immediate action required"
        ]

    return SimulationResponse(
        risk_level=risk_level,
        affected_radius=affected_radius,
        suggested_actions=suggested_actions
    )
