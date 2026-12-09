from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import json
from app.database import get_db
from app import models, schemas, auth
from app.ai_service import generate_study_plan

router = APIRouter(prefix="/api/planner", tags=["Planner"])

@router.post("/generate", response_model=schemas.PlanOut)
def create(payload: schemas.PlanCreate, db: Session = Depends(get_db),
           cur: models.User = Depends(auth.get_current_user)):
    data = generate_study_plan(payload.subject, payload.goal)
    p = models.StudyPlan(user_id=cur.id, subject=payload.subject, goal=payload.goal,
                         schedule=json.dumps(data, ensure_ascii=False))
    db.add(p); db.commit(); db.refresh(p)
    return p

@router.get("/", response_model=list[schemas.PlanOut])
def list_all(db: Session = Depends(get_db), cur: models.User = Depends(auth.get_current_user)):
    return db.query(models.StudyPlan).filter(models.StudyPlan.user_id == cur.id).all()