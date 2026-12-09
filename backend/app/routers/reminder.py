from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas, auth

router = APIRouter(prefix="/api/reminders", tags=["Reminders"])

@router.post("/", response_model=schemas.ReminderOut)
def create(payload: schemas.ReminderCreate, db: Session = Depends(get_db),
           cur: models.User = Depends(auth.get_current_user)):
    r = models.Reminder(user_id=cur.id, title=payload.title, due_time=payload.due_time)
    db.add(r); db.commit(); db.refresh(r)
    return r

@router.get("/", response_model=list[schemas.ReminderOut])
def list_all(db: Session = Depends(get_db), cur: models.User = Depends(auth.get_current_user)):
    return db.query(models.Reminder).filter(models.Reminder.user_id == cur.id).order_by(models.Reminder.due_time).all()

@router.patch("/{rid}/done", response_model=schemas.ReminderOut)
def done(rid: int, db: Session = Depends(get_db), cur: models.User = Depends(auth.get_current_user)):
    r = db.query(models.Reminder).filter(models.Reminder.id == rid, models.Reminder.user_id == cur.id).first()
    if not r:
        raise HTTPException(404, "Không tìm thấy")
    r.is_done = True; db.commit(); db.refresh(r)
    return r