from pathlib import Path

from fastapi.testclient import TestClient

from app.main import app


class DummyTask:
    id = "task-123"


class DummyAsyncResult:
    def __init__(self, task_id: str, app=None) -> None:
        self.task_id = task_id
        self.state = "SUCCESS"
        self.result = {"rows": 4}

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.db.database import get_db
from app.db.models import Base, TaskHistory

engine = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base.metadata.create_all(bind=engine)

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db


def test_submit_file_returns_task_id(tmp_path, monkeypatch) -> None:
    dummy_file = tmp_path / "sample.csv"
    dummy_file.write_text("id,name\n1,Ana\n2,Ben\n")

    monkeypatch.setattr("app.api.routes.upload_file", lambda f, n: None)
    monkeypatch.setattr("app.api.routes.process_data_task.apply_async", lambda args, task_id: None)

    client = TestClient(app)
    with dummy_file.open("rb") as handle:
        response = client.post(
            "/api/tasks/submit",
            files={"file": ("sample.csv", handle, "text/csv")},
        )

    assert response.status_code == 200
    data = response.json()
    assert "task_id" in data
    assert data["status"] == "PENDING"


def test_status_endpoint_returns_success_result(monkeypatch) -> None:
    db = TestingSessionLocal()
    # Clean up before test just in case
    db.query(TaskHistory).delete()
    task = TaskHistory(id="task-123", filename="test.csv", status="SUCCESS", result_json={"rows": 4})
    db.add(task)
    db.commit()
    db.close()

    client = TestClient(app)
    response = client.get("/api/tasks/status/task-123")

    assert response.status_code == 200
    assert response.json() == {
        "task_id": "task-123",
        "status": "SUCCESS",
        "result": {"rows": 4},
    }
