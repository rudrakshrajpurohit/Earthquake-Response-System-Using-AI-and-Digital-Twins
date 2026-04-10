from pydantic import BaseModel
from typing import Any, Dict, Optional
from datetime import datetime

class AIRequestInput(BaseModel):
    input_data: str
    parameters: Optional[Dict[str, Any]] = None

class AIRequestOutput(BaseModel):
    id: str
    input_data: str
    output_data: str
    timestamp: datetime

class HistoryResponse(BaseModel):
    id: str
    user_id: str
    input_data: str
    output_data: str
    timestamp: datetime
