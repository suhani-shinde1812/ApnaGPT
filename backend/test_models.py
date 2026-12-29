
from app.core.database import Base, engine

from app.models import User, Conversation, Message


print("SQLAlchemy Models Loaded Successfully!")

print("\nRegistered Tables:")

for table_name in Base.metadata.tables:
    print("-", table_name)


print("\nChecking Existing PostgreSQL Tables:")

from sqlalchemy import inspect

inspector = inspect(engine)

for table_name in inspector.get_table_names():
    print("-", table_name)

engine.dispose()
