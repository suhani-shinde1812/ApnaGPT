
from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime


# Data required to create a conversation
class ConversationCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)


# Data returned after creating or reading a conversation
class ConversationResponse(BaseModel):
    id: int
    user_id: int
    title: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Data required to create a message
class MessageCreate(BaseModel):
    role: str = Field(pattern="^(user|assistant|system)$")
    content: str = Field(min_length=1)


# Data returned after creating or reading a message
class MessageResponse(BaseModel):
    id: int
    conversation_id: int
    role: str
    content: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
