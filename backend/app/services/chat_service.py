
from sqlalchemy.orm import Session

from app.services.ai_service import generate_ai_response
from app.services.conversation_service import get_conversation_messages


def generate_response(
    db: Session,
    conversation_id: int,
    user_id: int,
    provider_name: str = "gemini"
) -> str:
    """
    Generate a response using the selected AI provider
    and previous conversation messages.
    """

    history = get_conversation_messages(
        db=db,
        conversation_id=conversation_id,
        user_id=user_id
    )

    if history is None:
        return ""

    messages = [
        {
            "role": message.role,
            "content": message.content
        }
        for message in history
    ]

    return generate_ai_response(
        provider_name=provider_name,
        messages=messages
    )
