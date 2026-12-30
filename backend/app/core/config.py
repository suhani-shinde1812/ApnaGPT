
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Gemini configuration
    GEMINI_API_KEY: str
    GEMINI_MODEL: str = "gemini-2.5-flash"

    # Ollama configuration
    OLLAMA_MODEL: str = "llama3.2:latest"
    OLLAMA_BASE_URL: str = "http://localhost:11434"

    # Default AI provider
    DEFAULT_AI_PROVIDER: str = "gemini"

    # Application configuration
    APP_NAME: str = "ApnaGPT"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    # Production database connection (Neon)
    DATABASE_URL: str | None = None

    # Local PostgreSQL configuration
    DB_HOST: str = "localhost"
    DB_PORT: int = 5432
    DB_NAME: str = "apnagpt_db"
    DB_USER: str = "postgres"
    DB_PASSWORD: str | None = None

    # JWT authentication configuration
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
