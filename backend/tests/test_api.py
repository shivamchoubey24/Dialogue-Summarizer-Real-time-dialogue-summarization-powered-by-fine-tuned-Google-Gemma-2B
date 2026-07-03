"""
Tests for Dialogue Summarizer API
Run with:  pytest backend/tests/ -v
"""
import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch, MagicMock
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.main    import app
from app.auth.jwt import create_token, verify_token

client = TestClient(app)


# ════════════════════════════════════════════
# JWT tests
# ════════════════════════════════════════════
class TestJWT:
    def test_create_token_returns_string(self):
        assert isinstance(create_token("alice"), str)

    def test_verify_valid_token(self):
        assert verify_token(create_token("alice")) == "alice"

    def test_verify_invalid_token(self):
        assert verify_token("this.is.garbage") is None

    def test_verify_tampered_token(self):
        token = create_token("alice")
        assert verify_token(token[:-5] + "XXXXX") is None


# ════════════════════════════════════════════
# Health
# ════════════════════════════════════════════
class TestHealth:
    @patch("app.main.redis")
    def test_health_ok(self, mock_redis):
        mock_redis.ping.return_value = True
        assert client.get("/health").status_code == 200

    @patch("app.main.redis")
    def test_health_redis_down(self, mock_redis):
        mock_redis.ping.side_effect = Exception("down")
        assert client.get("/health").status_code == 503


# ════════════════════════════════════════════
# Register
# ════════════════════════════════════════════
class TestRegister:
    @patch("app.auth.users.users_col")
    def test_register_new_user(self, mock_col):
        mock_col.insert_one.return_value = MagicMock()
        res = client.post("/register", json={"username": "newuser", "password": "secret123"})
        assert res.status_code == 201

    @patch("app.auth.users.users_col")
    def test_register_duplicate_user(self, mock_col):
        from pymongo.errors import DuplicateKeyError
        mock_col.insert_one.side_effect = DuplicateKeyError("duplicate")
        res = client.post("/register", json={"username": "taken", "password": "secret123"})
        assert res.status_code == 409

    def test_register_password_too_short(self):
        res = client.post("/register", json={"username": "bob", "password": "abc"})
        assert res.status_code == 422

    def test_register_username_too_short(self):
        res = client.post("/register", json={"username": "ab", "password": "validpass"})
        assert res.status_code == 422


# ════════════════════════════════════════════
# Login
# ════════════════════════════════════════════
class TestLogin:
    def test_login_missing_body_rejected(self):
        res = client.post("/login", json={})
        assert res.status_code == 422   # Pydantic rejects missing fields

    @patch("app.main.authenticate_user", return_value=True)
    def test_login_valid_credentials(self, mock_auth):
        res = client.post("/login", json={"username": "alice", "password": "secret123"})
        assert res.status_code == 200
        assert verify_token(res.json()["token"]) == "alice"

    @patch("app.main.authenticate_user", return_value=False)
    def test_login_wrong_password(self, mock_auth):
        res = client.post("/login", json={"username": "alice", "password": "wrongpass"})
        assert res.status_code == 401


# ════════════════════════════════════════════
# Start
# ════════════════════════════════════════════
class TestStart:
    @patch("app.main.enqueue_job", return_value="job-abc-123")
    def test_start_valid(self, mock_enqueue):
        token = create_token("user1")
        res   = client.post(f"/start?token={token}",
                            json={"text": "Hannah: Hi!\nPeter: Hello, how are you today?"})
        assert res.status_code == 200
        assert res.json()["job_id"] == "job-abc-123"

    def test_start_invalid_token(self):
        assert client.post("/start?token=badtoken",
                           json={"text": "some long enough text here"}).status_code == 401

    def test_start_text_too_short(self):
        token = create_token("user1")
        assert client.post(f"/start?token={token}",
                           json={"text": "hi"}).status_code == 422

    def test_start_text_too_long(self):
        token = create_token("user1")
        assert client.post(f"/start?token={token}",
                           json={"text": "x" * 2001}).status_code == 422

    @patch("app.main.enqueue_job", return_value="job-style-123")
    def test_start_with_style(self, mock_enqueue):
        token = create_token("user1")
        res = client.post(f"/start?token={token}",
                          json={"text": "Hannah: Hi!\nPeter: Hello, how are you?", "style": "bullets"})
        assert res.status_code == 200
        mock_enqueue.assert_called_once()
        call_args = mock_enqueue.call_args
        assert call_args[0][1] == "bullets"

    def test_start_invalid_style(self):
        token = create_token("user1")
        res = client.post(f"/start?token={token}",
                          json={"text": "Hannah: Hi!\nPeter: Hello, how are you?", "style": "invalid_style"})
        assert res.status_code == 422


# ════════════════════════════════════════════
# Result
# ════════════════════════════════════════════
class TestResult:
    @patch("app.main.get_job", return_value={"result": "Hannah meets Peter.", "status": "done"})
    def test_result_found(self, _):
        assert client.get("/result/some-id").json()["result"] == "Hannah meets Peter."

    @patch("app.main.get_job", return_value={"result": None, "status": "pending"})
    def test_result_pending(self, _):
        assert client.get("/result/some-id").json()["status"] == "pending"


# ════════════════════════════════════════════
# Batch summarization
# ════════════════════════════════════════════
class TestBatch:
    @patch("app.main.model_instance")
    def test_batch_valid(self, mock_model):
        mock_model.summarize.return_value = "Summary text here."
        token = create_token("user1")
        res = client.post(f"/batch?token={token}", json={
            "items": [
                {"text": "Hannah: Hi!\nPeter: Hello, how are you today?"},
                {"text": "Alice: Can we meet?\nBob: Sure, when works for you?"},
            ]
        })
        assert res.status_code == 200
        data = res.json()
        assert len(data["results"]) == 2
        assert all("summary" in r for r in data["results"])

    def test_batch_invalid_token(self):
        res = client.post("/batch?token=badtoken", json={
            "items": [{"text": "some long enough text here for testing"}]
        })
        assert res.status_code == 401

    def test_batch_empty_items(self):
        token = create_token("user1")
        res = client.post(f"/batch?token={token}", json={"items": []})
        assert res.status_code == 422

    def test_batch_too_many_items(self):
        token = create_token("user1")
        items = [{"text": f"Speaker: message number {i} is long enough"} for i in range(11)]
        res = client.post(f"/batch?token={token}", json={"items": items})
        assert res.status_code == 422


# ════════════════════════════════════════════
# Export
# ════════════════════════════════════════════
class TestExport:
    @patch("app.main.get_job", return_value={"result": "Summary of the conversation."})
    def test_export_markdown(self, _):
        res = client.get("/export/job-123?format=markdown")
        assert res.status_code == 200
        assert "# Summary" in res.text
        assert "Summary of the conversation." in res.text
        assert "text/markdown" in res.headers["content-type"]

    @patch("app.main.get_job", return_value={"result": "Summary of the conversation."})
    def test_export_txt(self, _):
        res = client.get("/export/job-123?format=txt")
        assert res.status_code == 200
        assert res.text == "Summary of the conversation."
        assert "text/plain" in res.headers["content-type"]

    @patch("app.main.get_job", return_value={"result": None})
    def test_export_not_found(self, _):
        res = client.get("/export/nonexistent")
        assert res.status_code == 404

    def test_export_invalid_format(self):
        res = client.get("/export/job-123?format=pdf")
        assert res.status_code == 400


# ════════════════════════════════════════════
# ROUGE Evaluation
# ════════════════════════════════════════════
class TestEvaluate:
    def test_evaluate_returns_scores(self):
        res = client.post("/evaluate", json={
            "generated": "Hannah and Peter discussed their plans for the weekend.",
            "reference": "Hannah and Peter talked about weekend plans."
        })
        assert res.status_code == 200
        data = res.json()
        assert "rouge1" in data
        assert "rouge2" in data
        assert "rougeL" in data
        for key in ["rouge1", "rouge2", "rougeL"]:
            assert "precision" in data[key]
            assert "recall" in data[key]
            assert "fmeasure" in data[key]
            assert 0 <= data[key]["fmeasure"] <= 1

    def test_evaluate_identical_texts(self):
        text = "The quick brown fox jumps over the lazy dog."
        res = client.post("/evaluate", json={"generated": text, "reference": text})
        assert res.status_code == 200
        assert res.json()["rouge1"]["fmeasure"] == 1.0

    def test_evaluate_text_too_short(self):
        res = client.post("/evaluate", json={"generated": "hi", "reference": "hello"})
        assert res.status_code == 422


# ════════════════════════════════════════════
# Worker task
# ════════════════════════════════════════════
class TestWorkerTask:
    @patch("app.queue.worker.save_job")
    @patch("app.queue.worker.redis")
    @patch("app.queue.worker.get_model")
    def test_task_publishes_end_signal(self, mock_get_model, mock_redis, mock_save):
        mock_model = MagicMock()
        mock_model.summarize.return_value = "Peter meets Hannah tonight."
        mock_get_model.return_value = mock_model
        from app.queue.worker import task
        task("Speaker: Some long dialogue text here for testing.", "job-xyz")
        published = [c.args[1] for c in mock_redis.publish.call_args_list]
        assert "[END]" in published
        mock_save.assert_called_once()
