from fastapi import APIRouter, Depends
from app.schemas.request import AIRequestInput, AIRequestOutput
from app.core.dependencies import get_current_user
from app.services.ai_service import AIService
from app.core.database import get_database
from datetime import datetime, timezone

router = APIRouter(tags=["process"])

@router.post("/process", response_model=AIRequestOutput)
async def process_data(request: AIRequestInput, current_user: dict = Depends(get_current_user)):
    # 1. Apply AI logic
    output_result = await AIService.process_data(request.input_data, request.parameters)
    
    # 2. Save input/output to database
    db = get_database()
    request_doc = {
        "user_id": current_user["id"],
        "input_data": request.input_data,
        "output_data": output_result,
        "timestamp": datetime.now(timezone.utc)
    }
    
    result = await db["requests"].insert_one(request_doc)
    
    # 3. Return response
    return AIRequestOutput(
        id=str(result.inserted_id),
        input_data=request.input_data,
        output_data=output_result,
        timestamp=request_doc["timestamp"]
    )
