from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app import auth, models
from app.ai_service import generate_flashcards

router = APIRouter(prefix="/api/flashcard", tags=["Flashcard"])

class FlashcardRequest(BaseModel):
    text: str

@router.post("/generate")
def generate(payload: FlashcardRequest, current: models.User = Depends(auth.get_current_user)):
    cards = generate_flashcards(payload.text)
    return {"flashcards": cards}