from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.schemas.request import HistoryResponse
from app.core.dependencies import get_current_user
from app.core.database import get_database
from bson import ObjectId
from bson.errors import InvalidId

router = APIRouter(tags=["history"])

@router.get("/history", response_model=List[HistoryResponse])
async def get_history(current_user: dict = Depends(get_current_user)):
    db = get_database()
    cursor = db["requests"].find({"user_id": current_user["id"]}).sort("timestamp", -1)
    
    history_list = []
    async for doc in cursor:
        history_list.append(
            HistoryResponse(
                id=str(doc["_id"]),
                user_id=doc["user_id"],
                input_data=doc["input_data"],
                output_data=doc["output_data"],
                timestamp=doc["timestamp"]
            )
        )
    return history_list

@router.get("/result/{id}", response_model=HistoryResponse)
async def get_result(id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    try:
        obj_id = ObjectId(id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid result ID format")
        
    doc = await db["requests"].find_one({"_id": obj_id, "user_id": current_user["id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Result not found or not owned by user")
        
    return HistoryResponse(
        id=str(doc["_id"]),
        user_id=doc["user_id"],
        input_data=doc["input_data"],
        output_data=doc["output_data"],
        timestamp=doc["timestamp"]
    )
