from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine
from app.config import get_settings
from app.routers import auth_router, planner, chatbot, reminder, progress, community, flashcard, summary

settings = get_settings()
Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.PROJECT_NAME, version=settings.VERSION)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(planner.router)
app.include_router(chatbot.router)
app.include_router(reminder.router)
app.include_router(progress.router)
app.include_router(community.router)
app.include_router(flashcard.router) # <-- Thêm mới
app.include_router(summary.router)   # <-- Thêm mới

@app.get("/")
def root():
    return {"app": settings.PROJECT_NAME, "status": "ok"}