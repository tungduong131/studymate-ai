from fastapi import APIRouter, Depends
from app import schemas, auth, models
from app.ai_service import chat_with_ai

router = APIRouter(prefix="/api/chat", tags=["ChatBot"])

@router.post("/")
def chat(payload: schemas.ChatRequest, cur: models.User = Depends(auth.get_current_user)):
    return {"reply": chat_with_ai(payload.message, payload.history)}