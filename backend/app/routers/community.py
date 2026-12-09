from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas, auth

router = APIRouter(prefix="/api/community", tags=["Community"])

@router.post("/", response_model=schemas.PostOut)
def create(payload: schemas.PostCreate, db: Session = Depends(get_db),
           cur: models.User = Depends(auth.get_current_user)):
    p = models.Post(author_id=cur.id, content=payload.content)
    db.add(p); db.commit(); db.refresh(p)
    return p

@router.get("/", response_model=list[schemas.PostOut])
def list_all(db: Session = Depends(get_db), cur: models.User = Depends(auth.get_current_user)):
    return db.query(models.Post).order_by(models.Post.created_at.desc()).limit(50).all()