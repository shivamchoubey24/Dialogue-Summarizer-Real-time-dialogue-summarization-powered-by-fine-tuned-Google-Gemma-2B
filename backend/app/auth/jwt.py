"""
JWT Authentication + Password Hashing
--------------------------------------
- create_token / verify_token for stateless auth
- hash_password / verify_password for user registration & login
- SECRET must be set via JWT_SECRET env var in production
"""
from jose import jwt, JWTError
from datetime import datetime, timedelta
from passlib.context import CryptContext
import os
import logging

logger   = logging.getLogger(__name__)
pwd_ctx  = CryptContext(schemes=["bcrypt"], deprecated="auto")

SECRET    = os.getenv("JWT_SECRET", "change-me-in-production")
ALGORITHM = "HS256"
EXPIRY_H  = int(os.getenv("JWT_EXPIRY_HOURS", "2"))


def hash_password(password: str) -> str:
    """Return a bcrypt hash of the given plain-text password."""
    return pwd_ctx.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    """Return True if `plain` matches the stored `hashed` password."""
    return pwd_ctx.verify(plain, hashed)


def create_token(user: str) -> str:
    """Create a signed JWT for the given username."""
    payload = {
        "sub": user,
        "exp": datetime.utcnow() + timedelta(hours=EXPIRY_H),
        "iat": datetime.utcnow(),
    }
    return jwt.encode(payload, SECRET, algorithm=ALGORITHM)


def verify_token(token: str) -> str | None:
    """Verify a JWT and return the subject (username), or None if invalid/expired."""
    try:
        payload = jwt.decode(token, SECRET, algorithms=[ALGORITHM])
        return payload.get("sub")
    except JWTError as e:
        logger.warning(f"Token verification failed: {e}")
        return None
