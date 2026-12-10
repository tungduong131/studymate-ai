from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List

class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    grade: str = "11A3"

class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    grade: str
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class PlanCreate(BaseModel):
    subject: str
    goal: str

class PlanOut(BaseModel):
    id: int
    subject: str
    goal: Optional[str]
    schedule: str
    created_at: datetime
    class Config:
        from_attributes = True

class ReminderCreate(BaseModel):
    title: str
    due_time: datetime

class ReminderOut(BaseModel):
    id: int
    title: str
    due_time: datetime
    is_done: bool
    class Config:
        from_attributes = True

class ProgressCreate(BaseModel):
    subject: str
    score: float
    hours_studied: float
    week: str

class ProgressOut(BaseModel):
    id: int
    subject: str
    score: float
    hours_studied: float
    week: str
    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    message: str
    history: List[dict] = []
    image_base64: Optional[str] = None # <-- Thêm trường này

class PostCreate(BaseModel):
    content: str

class PostOut(BaseModel):
    id: int
    content: str
    created_at: datetime
    author: UserOut
    class Config:
        from_attributes = True