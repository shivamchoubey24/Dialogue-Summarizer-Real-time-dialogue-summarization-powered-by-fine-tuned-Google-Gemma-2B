# 🗣️ Dialogue Summarizer 

**Real-time dialogue summarization powered by fine-tuned Google Gemma 2B**

A production-grade NLP system that takes any conversation — customer support, interviews, meetings, chat logs — and generates concise abstractive summaries using **Google Gemma 2B** fine-tuned with **LoRA** on the **SAMSum dataset**. Summaries stream word-by-word to a glassmorphism React UI via WebSocket.

---

## ✨ Features

- 🔥 **Real-time streaming** — word-by-word summary delivery via WebSocket
- 🎨 **4 summary styles** — Detailed, Concise, Bullet Points, Action Items
- 📦 **Batch processing** — summarize up to 10 dialogues in a single request
- 📊 **ROUGE evaluation** — built-in endpoint for benchmarking model performance
- 📥 **Export** — download summaries as Markdown or plain text
- 🌙 **Glassmorphism UI** — animated dark theme with responsive mobile design
- 🔐 **JWT auth + rate limiting** — secure endpoints with bcrypt password hashing
- 🐳 **One-command deploy** — fully containerized with Docker Compose
- ⚙️ **Reproducible ML pipeline** — a single script trains, tunes, and evaluates the model end to end

---

## 🏗️ Architecture

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────┐
│  React UI   │────▶│  FastAPI Backend  │────▶│  Redis Queue │
│  (Tailwind) │◀────│  (JWT + Rate Lim) │◀────│  (Pub/Sub)   │
└─────────────┘ WS  └──────────────────┘     └──────┬──────┘
                            │                        │
                     ┌──────▼──────┐          ┌──────▼──────┐
                     │   MongoDB   │          │   Worker    │
                     │  (Jobs/Auth)│          │  (Gemma 2B) │
                     └─────────────┘          └─────────────┘
```

**Flow:** User submits dialogue → FastAPI enqueues job in Redis → Worker loads Gemma 2B with LoRA adapter → tokens stream back via Redis Pub/Sub → WebSocket pushes each token to the React UI in real time.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Model** | Google Gemma 2B (`google/gemma-2-2b-it`), PEFT/LoRA, float16, ~5 GB RAM |
| **Dataset** | SAMSum — 16k messenger-style dialogues with human-written summaries |
| **Backend** | FastAPI, Redis (pub/sub + queue), MongoDB, JWT (python-jose), bcrypt, slowapi |
| **Frontend** | React 19, Tailwind CSS 3, WebSocket streaming, dark glassmorphism UI |
| **DevOps** | Docker Compose, GitHub Actions CI/CD, pytest, Jest |

---

## 🧠 ML Pipeline

The model is trained via a 5-stage pipeline, orchestrated end-to-end by `run_pipeline.py`:

| Stage | Description |
|-------|-------------|
| 1. Data Ingestion | Loads and explores the raw SAMSum dataset |
| 2. Data Transformation | Tokenizes dialogues/summaries for training |
| 3. Model Fine-Tuning | Fine-tunes Gemma 2B with LoRA adapters |
| 4. Model Evaluation | Benchmarks fine-tuned vs. base model with ROUGE |
| 5. API | Serves the model via the Docker Compose stack |

```bash
# Run the full pipeline
python run_pipeline.py

# Run a specific stage (e.g. fine-tuning only)
python run_pipeline.py --stage 3

# Run multiple stages
python run_pipeline.py --stage 1 2 3
```

---

## 🚀 Quick Start

### Prerequisites

- Python 3.10+, Node.js 18+, Docker & Docker Compose
- ~5 GB RAM for model inference (float16)

### Option 1 — Docker (recommended)

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/dialogue-summarizer.git
cd dialogue-summarizer

# Configure environment
cp .env.example .env   # Edit JWT_SECRET and other variables

# Launch all services
docker-compose up --build
```

Backend runs on `http://localhost:8000` · Frontend on `http://localhost:3000`

### Option 2 — Local Development

```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload

# Worker (separate terminal)
python -m app.queue.worker

# Frontend (separate terminal)
cd frontend
npm install
npm start
```

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/health` | No | Service health check (Redis status) |
| `POST` | `/register` | No | Create account (rate: 5/min) |
| `POST` | `/login` | No | Get JWT token (rate: 10/min) |
| `POST` | `/start?token=JWT` | Yes | Submit dialogue for async summarization |
| `GET` | `/result/{job_id}` | No | Poll for final result |
| `WS` | `/ws/{job_id}` | No | Stream tokens in real-time |
| `POST` | `/summarize` | No | Direct synchronous summarization |
| `POST` | `/batch?token=JWT` | Yes | Batch summarize up to 10 dialogues |
| `GET` | `/export/{job_id}` | No | Download summary as Markdown/TXT |
| `POST` | `/evaluate` | No | Compute ROUGE scores for benchmarking |

---

## 📈 Model Performance

Fine-tuned on SAMSum using LoRA (rank 16, alpha 32) for parameter-efficient training.

| Metric | Base Gemma 2B | Fine-tuned (LoRA) | Improvement |
|--------|--------------|-------------------|-------------|
| ROUGE-1 | ~28.0 | ~42.0 | **+50%** |
| ROUGE-2 | ~12.0 | ~19.0 | **+58%** |
| ROUGE-L | ~24.0 | ~38.0 | **+58%** |

> Use the `/evaluate` endpoint to compute ROUGE scores on your own dialogues.

---

## 📁 Project Structure

```
full_project/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app + all endpoints
│   │   ├── auth/
│   │   │   ├── jwt.py           # JWT creation/verification
│   │   │   └── users.py         # User registration/auth
│   │   ├── db/
│   │   │   └── mongo.py         # MongoDB operations
│   │   ├── model/
│   │   │   └── model_loader.py  # Gemma 2B + LoRA singleton
│   │   └── queue/
│   │       ├── queue.py         # Job enqueueing
│   │       └── worker.py        # Summarization worker
│   ├── tests/
│   │   └── test_api.py          # 20+ pytest tests
│   ├── gemma2-2b-final-adapter/ # LoRA adapter weights
│   ├── requirements.txt
│   ├── Dockerfile
│   └── worker.Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/Layout.js  # App shell + navigation
│   │   ├── context/AppContext.js  # Global state
│   │   └── pages/                # 7 page components
│   ├── public/
│   └── package.json
├── stage1_data_ingestion/
├── stage2_data_transformation/
├── stage3_model_finetuning/
├── stage4_model_evaluation/
├── run_pipeline.py               # Master pipeline runner (stages 1-5)
├── docker-compose.yml
├── .github/workflows/ci.yml
├── .env.example
├── pyproject.toml
├── pytest.ini
├── LICENSE
└── README.md
```

---

## 🧪 Running Tests

### Backend

```bash
cd backend
pip install pytest httpx pytest-asyncio
pytest tests/ -v --tb=short
```

### Frontend

```bash
cd frontend
npm test -- --watchAll=false
```

---

## 🐳 Docker Deployment

All services include health checks and automatic restart policies.

```bash
docker-compose up --build -d
```

| Service | Port | Description |
|---------|------|-------------|
| `backend` | 8000 | FastAPI application server |
| `worker` | — | Gemma 2B inference worker |
| `redis` | 6379 | Message queue + pub/sub |
| `mongodb` | 27017 | Persistent storage |

```bash
# Check service health
curl http://localhost:8000/health

# View logs
docker-compose logs -f backend worker
```

---

## ⚙️ CI/CD Pipeline

Every push to `main` or `develop` triggers a 3-stage GitHub Actions pipeline:

```
push → [Lint] → [Test + Coverage] → [Docker Build]
```

| Stage | Tools | Purpose |
|-------|-------|---------|
| **Lint** | `black --check` + `flake8` | Code formatting & style |
| **Test** | `pytest` + coverage report | 20+ tests with Redis & MongoDB services |
| **Docker** | `docker-compose build` | Validate container builds |

### Run CI checks locally

```bash
# Lint
black --check backend/app/
flake8 backend/app/ --max-line-length=100

# Test
pytest backend/tests/ -v

# Docker
docker-compose build
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Please run `black` and `flake8` before submitting.

---

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
