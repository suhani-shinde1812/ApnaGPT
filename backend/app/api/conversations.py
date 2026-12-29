
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User

from app.schemas.conversation import (
    ConversationCreate,
    ConversationResponse,
    MessageCreate,
    MessageResponse
)

from app.services.conversation_service import (
    create_conversation,
    get_user_conversations,
    get_conversation_by_id,
    create_message,
    get_conversation_messages,
    delete_conversation
)


router = APIRouter(
    prefix="/api/v1/conversations",
    tags=["Conversations"]
)


# CREATE CONVERSATION
@router.post("/", response_model=ConversationResponse, status_code=201)
def add_conversation(
    conversation_data: ConversationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    conversation = create_conversation(
        db,
        current_user.id,
        conversation_data.title
    )

    return conversation


# GET MY CONVERSATIONS
@router.get("/my", response_model=list[ConversationResponse])
def list_my_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return get_user_conversations(db, current_user.id)


# GET ONE CONVERSATION
@router.get("/{conversation_id}", response_model=ConversationResponse)
def get_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    conversation = get_conversation_by_id(
        db,
        conversation_id,
        current_user.id
    )

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    return conversation


# ADD MESSAGE
@router.post(
    "/{conversation_id}/messages",
    response_model=MessageResponse,
    status_code=201
)
def add_message(
    conversation_id: int,
    message_data: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    message = create_message(
        db,
        conversation_id,
        current_user.id,
        message_data.role,
        message_data.content
    )

    if not message:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    return message


# GET MESSAGE HISTORY
@router.get(
    "/{conversation_id}/messages",
    response_model=list[MessageResponse]
)
def list_messages(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    messages = get_conversation_messages(
        db,
        conversation_id,
        current_user.id
    )

    if messages is None:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    return messages


# DELETE CONVERSATION
@router.delete("/{conversation_id}")
def remove_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    deleted = delete_conversation(
        db,
        conversation_id,
        current_user.id
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    return {
        "message": "Conversation deleted successfully"
    }
