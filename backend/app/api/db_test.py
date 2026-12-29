
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.core.database import get_db


router = APIRouter(
    prefix="/api/v1/database",
    tags=["Database"]
)


@router.get("/test")
def test_database(db: Session = Depends(get_db)):

    result = db.execute(text("SELECT 1"))

    return {
        "message": "Database connected successfully!",
        "database_test": result.scalar()
    }
