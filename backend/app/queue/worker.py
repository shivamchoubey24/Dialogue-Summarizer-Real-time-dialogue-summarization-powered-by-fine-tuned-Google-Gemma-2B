"""
🏆 DIALOGUE SUMMARIZATION WORKER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Uses shared Gemma 2B model loaded in model_loader.
"""

from redis import Redis
from app.model.model_loader import get_model
from app.db.mongo import save_job
import os
import logging
import re

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
redis = Redis(host=REDIS_HOST, port=6379)

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# INPUT CLEANING
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def clean_dialogue(text: str) -> str:
    """
    Clean input to match SAMSum training format exactly.
    SAMSum format: 'Speaker: message' lines separated by newlines.
    No emojis, no extra whitespace, no special characters.
    """
    lines = text.strip().split("\n")
    cleaned = []

    for line in lines:
        line = line.strip()
        if not line:
            continue

        # Remove emojis and special unicode characters
        line = re.sub(r'[^\x00-\x7F]+', '', line).strip()

        if not line:
            continue

        # Ensure proper "Speaker: message" format
        if ":" in line:
            parts = line.split(":", 1)
            speaker = parts[0].strip()
            message = parts[1].strip()
            if speaker and message:
                cleaned.append(f"{speaker}: {message}")
        else:
            # Line without speaker — append to last line if exists
            if cleaned:
                cleaned[-1] += f" {line}"

    return "\n".join(cleaned)

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# DIALOGUE ANALYSIS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def analyze_dialogue(text: str) -> dict:
    """Analyze dialogue structure"""
    lines = text.strip().split("\n")
    speakers = {}
    exchanges = 0
    meaningful_content = 0

    for line in lines:
        if ":" in line:
            speaker = line.split(":")[0].strip()
            msg = line.split(":", 1)[1].strip()
            speakers[speaker] = speakers.get(speaker, 0) + 1
            exchanges += 1
            if len(msg) > 10:
                meaningful_content += 1

    return {
        "speakers": len(speakers),
        "exchanges": exchanges,
        "lines": len(lines),
        "words": len(text.split()),
        "meaningful": meaningful_content,
        "speaker_names": list(speakers.keys()),
    }


def classify_conversation(analysis: dict) -> str:
    """Classify conversation size"""
    exchanges = analysis["exchanges"]
    if exchanges <= 6:
        return "tiny"
    elif exchanges <= 12:
        return "small"
    elif exchanges <= 30:
        return "medium"
    else:
        return "large"

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# SUMMARIZATION — uses shared Gemma model
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def local_summary(text: str, style: str = "detailed") -> str:
    """Main summarization function using Gemma model"""

    cleaned = clean_dialogue(text)
    logger.info(f"🧹 Cleaned input:\n{cleaned}")

    analysis = analyze_dialogue(cleaned)
    logger.info(f"📊 {analysis['speakers']} speakers, {analysis['exchanges']} exchanges")

    if analysis["meaningful"] < 1:
        return "Conversation too brief to summarize meaningfully."

    model_instance = get_model()
    summary = model_instance.summarize(cleaned, style=style)

    logger.info(f"✅ Summary: {summary}")
    return summary

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# WORKER TASK — MAIN ENTRY POINT
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def task(text: str, job_id: str, style: str = "detailed") -> None:
    """Main worker task"""

    logger.info(f"🚀 Starting job: {job_id}")
    logger.info(f"📝 Input: {len(text)} chars, {len(text.split())} words")

    try:
        if not text.strip():
            raise ValueError("Empty input")

        summary = local_summary(text, style)

        if not summary or len(summary.strip()) < 5:
            summary = "Could not generate meaningful summary."

        logger.info(f"✅ Final summary: {summary}")

        # Stream to Redis word by word
        for word in summary.split():
            redis.publish(job_id, word)

        redis.publish(job_id, "[END]")

        # Save to MongoDB
        save_job(job_id, summary)
        logger.info(f"✅ Job {job_id} completed")

    except Exception as e:
        logger.error(f"❌ Job {job_id} failed: {e}")
        redis.publish(job_id, f"[ERROR]{str(e)}")