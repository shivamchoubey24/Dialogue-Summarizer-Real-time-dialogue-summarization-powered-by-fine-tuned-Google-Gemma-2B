"""
Queue — Windows compatible version
Uses threading instead of rq fork (fork is Linux only)
"""
from redis import Redis
import threading
import uuid
import os

redis = Redis(host=os.getenv("REDIS_HOST", "localhost"), port=6379)


def enqueue_job(text: str, style: str = "detailed") -> str:
    """Enqueue a summarization job. Returns job_id."""
    job_id = str(uuid.uuid4())

    # Run in background thread (works on Windows unlike rq fork)
    def run():
        try:
            from app.queue.worker import task
            task(text, job_id, style=style)
        except Exception as e:
            redis.publish(job_id, f"[ERROR]{str(e)}")

    thread = threading.Thread(target=run, daemon=True)
    thread.start()
    return job_id
