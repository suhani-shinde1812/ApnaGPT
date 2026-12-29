
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.conversation import Conversation
from app.models.message import Message


# CREATE CONVERSATION
def create_conversation(db: Session, user_id: int, title: str):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        return None

    new_conversation = Conversation(
        user_id=user_id,
        title=title
    )

    try:
        db.add(new_conversation)
        db.commit()
        db.refresh(new_conversation)

    except Exception:
        db.rollback()
        raise

    return new_conversation


# GET ALL CONVERSATIONS OF A USER
def get_user_conversations(db: Session, user_id: int):
    return (
        db.query(Conversation)
        .filter(Conversation.user_id == user_id)
        .order_by(Conversation.id.desc())
        .all()
    )

# GET ONE CONVERSATION
def get_conversation_by_id(
    db: Session,
    conversation_id: int,
    user_id: int
):
    return (
        db.query(Conversation)
        .filter(
            Conversation.id == conversation_id,
            Conversation.user_id == user_id
        )
        .first()
    )


# ADD MESSAGE
def create_message(
    db: Session,
    conversation_id: int,
    user_id: int,
    role: str,
    content: str
):
    conversation = get_conversation_by_id(
        db, conversation_id, user_id
    )

    if not conversation:
        return None

    new_message = Message(
        conversation_id=conversation_id,
        role=role,
        content=content
    )

    try:
        db.add(new_message)
        db.commit()
        db.refresh(new_message)
    except Exception:
        db.rollback()
        raise

    return new_message

# GET MESSAGE HISTORY
def get_conversation_messages(
    db: Session,
    conversation_id: int,
    user_id: int
):
    conversation = get_conversation_by_id(
        db, conversation_id, user_id
    )

    if not conversation:
        return None

    return (
        db.query(Message)
        .filter(Message.conversation_id == conversation_id)
        .order_by(Message.id.asc())
        .all()
    )

# DELETE CONVERSATION
def delete_conversation(
    db: Session,
    conversation_id: int,
    user_id: int
):
    conversation = get_conversation_by_id(
        db, conversation_id, user_id
    )

    if not conversation:
        return False

    try:
        db.delete(conversation)
        db.commit()
    except Exception:
        db.rollback()
        raise

    return True