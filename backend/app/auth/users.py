"""
User management
---------------
Handles user registration and authentication.
Passwords stored as bcrypt hashes — never plain text.
"""
from pymongo import MongoClient
from pymongo.errors import PyMongoError, DuplicateKeyError
import bcrypt
import os
import logging

logger = logging.getLogger(__name__)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
client    = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
db        = client["dialogue_summarizer"]
users_col = db["users"]

# Ensure username is unique (may fail if MongoDB not running)
try:
    users_col.create_index("username", unique=True)
except Exception:
    logger.warning("Could not create index — MongoDB may be unavailable")


def register_user(username: str, password: str) -> tuple[bool, str]:
    """
    Register a new user.
    Returns (True, "ok") on success, (False, reason) on failure.
    """
    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt())
    try:
        users_col.insert_one({
            "username": username.lower().strip(),
            "password": hashed,
        })
        logger.info(f"User registered: {username}")
        return True, "ok"
    except DuplicateKeyError:
        return False, "Username already taken."
    except PyMongoError as e:
        logger.error(f"Registration error: {e}")
        return False, "Registration failed. Please try again."


def authenticate_user(username: str, password: str) -> bool:
    """
    Verify username + password.
    Returns True if credentials are valid.
    """
    try:
        user = users_col.find_one({"username": username.lower().strip()})
        if not user:
            return False
        return bcrypt.checkpw(password.encode(), user["password"])
    except PyMongoError as e:
        logger.error(f"Auth error: {e}")
        return False
