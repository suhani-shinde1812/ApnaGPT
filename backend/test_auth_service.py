
from app.core.database import SessionLocal
from app.services.auth_service import login_user

db = SessionLocal()

try:
    result = login_user(
        db,
        "apnagpt.login.tester2026@gmail.com",
        "ApnaGPT@2026Test"
    )

    print("Login service successful:", result is not None)

    if result:
        print("Token generated:", bool(result["access_token"]))
        print("Token type:", result["token_type"])

finally:
    db.close()
