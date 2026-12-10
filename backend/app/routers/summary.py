from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app import auth, models
from app.ai_service import summarize_text

router = APIRouter(prefix="/api/summary", tags=["Summary"])

class SummaryRequest(BaseModel):
    text: str

@router.post("/")
def summarize(payload: SummaryRequest, current: models.User = Depends(auth.get_current_user)):
    result = summarize_text(payload.text)
    return {"summary": result}