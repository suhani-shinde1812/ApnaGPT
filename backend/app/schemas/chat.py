
from typing import Literal

from pydantic import BaseModel, Field

from app.core.config import settings


class ChatRequest(BaseModel):

    conversation_id: int = Field(gt=0)

    message: str = Field(min_length=1)

    provider: Literal["gemini", "ollama"] = settings.DEFAULT_AI_PROVIDER
