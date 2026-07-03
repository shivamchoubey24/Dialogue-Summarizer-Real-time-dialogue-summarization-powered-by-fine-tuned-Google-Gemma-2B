"""
Main FastAPI application — Dialogue Summarizer API
"""
from fastapi import FastAPI, WebSocket, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from pydantic import BaseModel, Field
from app.model.model_loader import get_model
from app.auth.jwt import create_token, verify_token
from app.auth.users import register_user, authenticate_user
from app.queue.queue import enqueue_job
from app.db.mongo import get_job
from redis import Redis
import asyncio
import logging
import os

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

limiter = Limiter(key_func=get_remote_address)
app     = FastAPI(title="Dialogue Summarizer API", version="1.0.0")

# Lazy model loading — only instantiate when an endpoint actually needs it
model_instance = None

def _get_model():
    global model_instance
    if model_instance is None:
        model_instance = get_model()
    return model_instance

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
redis = Redis(host=REDIS_HOST, port=6379, decode_responses=False)


class RegisterRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=30)
    password: str = Field(..., min_length=6, max_length=100)

class LoginRequest(BaseModel):
    username: str
    password: str

class StartRequest(BaseModel):
    text: str = Field(..., min_length=10, max_length=2000)
    style: str = Field(default="detailed", pattern="^(detailed|concise|bullets|action_items)$")

class BatchItem(BaseModel):
    text: str = Field(..., min_length=10, max_length=2000)
    style: str = Field(default="detailed", pattern="^(detailed|concise|bullets|action_items)$")

class BatchRequest(BaseModel):
    items: list[BatchItem] = Field(..., min_length=1, max_length=10)

class EvaluateRequest(BaseModel):
    generated: str = Field(..., min_length=5)
    reference: str = Field(..., min_length=5)


@app.post("/summarize")
async def summarize_api(data: dict):
    text = data.get("text")

    if not text:
        return {"error": "No text provided"}

    model = _get_model()
    summary = model.summarize(text)

    return {"summary": summary}


@app.get("/health")
def health():
    try:
        redis.ping()
        return {"status": "ok", "redis": "connected"}
    except Exception:
        raise HTTPException(status_code=503, detail="Redis unavailable")


@app.post("/register", status_code=201)
@limiter.limit("5/minute")
def register(request: Request, body: RegisterRequest):
    success, msg = register_user(body.username, body.password)
    if not success:
        raise HTTPException(status_code=409, detail=msg)
    return {"message": "Account created successfully."}


@app.post("/login")
@limiter.limit("10/minute")
def login(request: Request, body: LoginRequest):
    user = authenticate_user(body.username, body.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid username or password.")
    token = create_token(body.username)
    logger.info(f"Successful login: {body.username}")
    return {"token": token}


@app.post("/start")
@limiter.limit("10/minute")
def start(request: Request, token: str, body: StartRequest):
    user = verify_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired token.")
    try:
        job_id = enqueue_job(body.text, body.style)
        logger.info(f"Job {job_id} queued for user: {user}")
        return {"job_id": job_id, "status": "queued"}
    except Exception as e:
        logger.error(f"Failed to enqueue job: {e}")
        raise HTTPException(status_code=500, detail="Failed to queue job.")


@app.get("/result/{job_id}")
def result(job_id: str):
    try:
        data = get_job(job_id)
        if not data.get("result"):
            return {"status": "pending", "result": None}
        return {"status": "done", "result": data["result"]}
    except Exception as e:
        logger.error(f"Result fetch error for {job_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch result.")


@app.post("/batch")
def batch(token: str, body: BatchRequest):
    user = verify_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired token.")
    model = _get_model()
    results = []
    for item in body.items:
        try:
            summary = model.summarize(item.text, style=item.style)
            results.append({"summary": summary, "status": "done"})
        except Exception as e:
            results.append({"summary": None, "status": "error", "error": str(e)})
    return {"results": results}


@app.get("/export/{job_id}")
def export(job_id: str, format: str = "markdown"):
    if format not in ("markdown", "txt"):
        raise HTTPException(status_code=400, detail="Unsupported format. Use 'markdown' or 'txt'.")
    data = get_job(job_id)
    if not data.get("result"):
        raise HTTPException(status_code=404, detail="Job not found or not complete.")
    text = data["result"]
    if format == "markdown":
        content = f"# Summary\n\n{text}\n"
        return PlainTextResponse(content=content, media_type="text/markdown")
    else:
        return PlainTextResponse(content=text, media_type="text/plain")


@app.post("/evaluate")
def evaluate(body: EvaluateRequest):
    from rouge_score import rouge_scorer
    scorer = rouge_scorer.RougeScorer(["rouge1", "rouge2", "rougeL"], use_stemmer=True)
    scores = scorer.score(body.reference, body.generated)
    return {
        key: {
            "precision": round(scores[key].precision, 4),
            "recall": round(scores[key].recall, 4),
            "fmeasure": round(scores[key].fmeasure, 4),
        }
        for key in ["rouge1", "rouge2", "rougeL"]
    }


@app.websocket("/ws/{job_id}")
async def websocket_stream(ws: WebSocket, job_id: str):
    await ws.accept()
    pubsub = redis.pubsub()
    pubsub.subscribe(job_id)
    logger.info(f"WebSocket connected: job {job_id}")
    try:
        timeout = 0
        while timeout < 60000:   # 600 seconds = 10 minutes
            msg = pubsub.get_message()
            if msg and msg["type"] == "message":
                token = msg["data"].decode()
                if token == "[END]":
                    await ws.send_json({"done": True}); break
                elif token.startswith("[ERROR]"):
                    await ws.send_json({"error": token[7:]}); break
                else:
                    await ws.send_json({"token": token})
                timeout = 0
            else:
                timeout += 1
            await asyncio.sleep(0.01)
        else:
            await ws.send_json({"error": "Timeout: job took too long."})
    except Exception as e:
        logger.error(f"WebSocket error job {job_id}: {e}")
    finally:
        pubsub.unsubscribe(job_id)
        try:
            await ws.close()
        except RuntimeError:
            pass