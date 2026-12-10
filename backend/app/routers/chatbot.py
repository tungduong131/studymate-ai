from fastapi import APIRouter, Depends
from app import schemas, auth, models
from app.ai_service import chat_with_ai

router = APIRouter(prefix="/api/chat", tags=["ChatBot"])

@router.post("/")
def chat(payload: schemas.ChatRequest, current: models.User = Depends(auth.get_current_user)):
    reply = chat_with_ai(payload.message, payload.history, payload.image_base64)
    return {"reply": reply}