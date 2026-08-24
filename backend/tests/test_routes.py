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


def test_submit_file_returns_task_id(tmp_path, monkeypatch) -> None:
    dummy_file = tmp_path / "sample.csv"
    dummy_file.write_text("id,name\n1,Ana\n2,Ben\n")

    def fake_delay(filepath: str) -> DummyTask:
        assert Path(filepath).name.endswith("sample.csv")
        return DummyTask()

    monkeypatch.setattr("app.api.routes.process_data_task.delay", fake_delay)

    client = TestClient(app)
    with dummy_file.open("rb") as handle:
        response = client.post(
            "/api/tasks/submit",
            files={"file": ("sample.csv", handle, "text/csv")},
        )

    assert response.status_code == 200
    assert response.json() == {"task_id": "task-123", "status": "PENDING"}


def test_status_endpoint_returns_success_result(monkeypatch) -> None:
    monkeypatch.setattr("app.api.routes.AsyncResult", DummyAsyncResult)

    client = TestClient(app)
    response = client.get("/api/tasks/status/task-123")

    assert response.status_code == 200
    assert response.json() == {
        "task_id": "task-123",
        "status": "SUCCESS",
        "result": {"rows": 4},
    }
