
from sqlalchemy import create_engine, URL
from sqlalchemy.engine import make_url
from sqlalchemy.orm import declarative_base, sessionmaker, Session

from app.core.config import settings


# Use Neon DATABASE_URL when provided.
# Otherwise, use the existing local PostgreSQL configuration.
if settings.DATABASE_URL:
    database_url = make_url(settings.DATABASE_URL)

    # Use the psycopg 3 driver already installed in the project.
    DATABASE_URL = database_url.set(
        drivername="postgresql+psycopg"
    )
else:
    DATABASE_URL = URL.create(
        drivername="postgresql+psycopg",
        username=settings.DB_USER,
        password=settings.DB_PASSWORD or "",
        host=settings.DB_HOST,
        port=settings.DB_PORT,
        database=settings.DB_NAME
    )


engine = create_engine(
    DATABASE_URL,
    echo=settings.DEBUG,
    pool_pre_ping=True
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
