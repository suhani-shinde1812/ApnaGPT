
from sqlalchemy import create_engine
from sqlalchemy import URL
from sqlalchemy.orm import declarative_base, sessionmaker

from app.core.config import settings
from sqlalchemy.orm import Session

DATABASE_URL = URL.create(
    drivername="postgresql+psycopg",
    username=settings.DB_USER,
    password=settings.DB_PASSWORD,
    host=settings.DB_HOST,
    port=settings.DB_PORT,
    database=settings.DB_NAME
)


engine = create_engine(
    DATABASE_URL,
    echo=settings.DEBUG
)


SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False
)


Base = declarative_base()

def get_db():
    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()
