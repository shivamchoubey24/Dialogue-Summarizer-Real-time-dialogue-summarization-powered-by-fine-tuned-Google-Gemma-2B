"""
MongoDB integration
-------------------
Handles job results and user accounts.
"""
from pymongo import MongoClient, ASCENDING
from pymongo.errors import PyMongoError, DuplicateKeyError
import os
import logging

logger = logging.getLogger(__name__)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")

try:
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    db     = client["dialogue_summarizer"]
    jobs   = db["results"]
    users  = db["users"]
    # Unique index on username (may fail if MongoDB not running)
    try:
        users.create_index([("username", ASCENDING)], unique=True)
    except Exception:
        logger.warning("Could not create index — MongoDB may be unavailable")
    logger.info("MongoDB client initialized.")
except Exception as e:
    logger.error(f"MongoDB connection failed: {e}")
    client = db = jobs = users = None


# ── Jobs ──────────────────────────────────────────
def save_job(job_id: str, result: str) -> bool:
    try:
        jobs.update_one(
            {"job_id": job_id},
            {"$set": {"result": result, "status": "done"}},
            upsert=True
        )
        return True
    except PyMongoError as e:
        logger.error(f"Failed to save job {job_id}: {e}")
        return False


def get_job(job_id: str) -> dict:
    try:
        data = jobs.find_one({"job_id": job_id}, {"_id": 0})
        return data if data else {"result": None, "status": "pending"}
    except PyMongoError as e:
        logger.error(f"Failed to fetch job {job_id}: {e}")
        return {"result": None, "status": "error"}


# ── Users ─────────────────────────────────────────
def create_user(username: str, hashed_password: str) -> bool:
    """
    Insert a new user. Returns False if username already exists.
    """
    try:
        users.insert_one({"username": username, "password": hashed_password})
        return True
    except DuplicateKeyError:
        return False
    except PyMongoError as e:
        logger.error(f"Failed to create user {username}: {e}")
        return False


def get_user(username: str) -> dict | None:
    """Return the user document or None if not found."""
    try:
        return users.find_one({"username": username}, {"_id": 0})
    except PyMongoError as e:
        logger.error(f"Failed to fetch user {username}: {e}")
        return None
