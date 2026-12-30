from app.api.uploads import router as uploads_router
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.health import router as health_router
from app.api.chat import router as chat_router
from app.core.config import settings
from app.api.db_test import router as db_test_router
from app.api.users import router as users_router
from app.api.conversations import router as conversations_router
from app.api.auth import router as auth_router


app = FastAPI(
    title=settings.APP_NAME,
    description="An Intelligent Personal AI Workspace",
    version=settings.APP_VERSION,
    debug=settings.DEBUG
)
app.include_router(uploads_router)


# CORS CONFIGURATION
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://apna-gpt-hazel.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": f"Welcome to {settings.APP_NAME}!",
        "status": "Running successfully",
        "version": settings.APP_VERSION
    }


# API ROUTERS
app.include_router(health_router)
app.include_router(chat_router)
app.include_router(db_test_router)
app.include_router(users_router)
app.include_router(conversations_router)
app.include_router(auth_router)
