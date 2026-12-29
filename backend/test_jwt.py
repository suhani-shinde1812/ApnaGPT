
from app.core.security import (
    create_access_token,
    verify_access_token
)

# Generate token for test user ID 123
token = create_access_token(123)

print("JWT generated successfully!")

# Verify generated token
user_id = verify_access_token(token)

print("Verified User ID:", user_id)

# Test an invalid token
invalid_user_id = verify_access_token("invalid.token.value")

print("Invalid Token Result:", invalid_user_id)

# Basic verification
assert user_id == 123
assert invalid_user_id is None

print("All JWT tests passed!")
