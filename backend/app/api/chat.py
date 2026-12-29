
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.chat import ChatRequest
from app.services.chat_service import generate_response
from app.services.conversation_service import create_message

router = APIRouter(prefix="/api/v1/chat", tags=["Chat"])


@router.post("/message")
def send_message(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Save the user's message.
    user_message = create_message(
        db=db,
        conversation_id=request.conversation_id,
        user_id=current_user.id,
        role="user",
        content=request.message
    )

    if user_message is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    # Generate response using the selected provider.
    try:
        ai_response = generate_response(
            db=db,
            conversation_id=request.conversation_id,
            user_id=current_user.id,
            provider_name=request.provider
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI provider is temporarily unavailable"
        )

    # Save the assistant's response.
    assistant_message = create_message(
        db=db,
        conversation_id=request.conversation_id,
        user_id=current_user.id,
        role="assistant",
        content=ai_response
    )

    if assistant_message is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    return {
        "conversation_id": request.conversation_id,
        "provider": request.provider,
        "user_message": {
            "id": user_message.id,
            "content": user_message.content,
            "role": user_message.role
        },
        "ai_response": {
            "id": assistant_message.id,
            "content": assistant_message.content,
            "role": assistant_message.role
        }
    }
