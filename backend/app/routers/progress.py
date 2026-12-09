from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas, auth

router = APIRouter(prefix="/api/progress", tags=["Progress"])

@router.post("/", response_model=schemas.ProgressOut)
def add(payload: schemas.ProgressCreate, db: Session = Depends(get_db),
        cur: models.User = Depends(auth.get_current_user)):
    p = models.Progress(user_id=cur.id, **payload.dict())
    db.add(p); db.commit(); db.refresh(p)
    return p

@router.get("/", response_model=list[schemas.ProgressOut])
def list_all(db: Session = Depends(get_db), cur: models.User = Depends(auth.get_current_user)):
    return db.query(models.Progress).filter(models.Progress.user_id == cur.id).all()