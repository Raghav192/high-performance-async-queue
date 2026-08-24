import asyncio
from pathlib import Path
from uuid import uuid4
import io

from celery.result import AsyncResult
from fastapi import APIRouter, File, HTTPException, UploadFile, status, Depends, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session

from app.api.schemas import TaskStatus, TaskSubmission
from app.core.celery_worker import celery_app, process_data_task
from app.core.config import settings
from app.db.database import get_db
from app.db.models import TaskHistory
from app.core.storage import upload_file

router = APIRouter(tags=["api"])

@router.get("/ping")
def ping() -> dict[str, str]:
    return {"message": "pong"}

@router.post("/tasks/submit", response_model=TaskSubmission)
async def submit_file(file: UploadFile = File(...), db: Session = Depends(get_db)) -> TaskSubmission:
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A CSV file is required.",
        )

    original_name = Path(file.filename).name
    if not original_name.lower().endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only CSV files are supported.",
        )

    content_type = (file.content_type or "").lower()
    if content_type and content_type not in {"text/csv", "application/vnd.ms-excel", "text/plain"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type.",
        )

    stored_name = f"{uuid4().hex}_{original_name}"
    
    file_content = await file.read()
    file_obj = io.BytesIO(file_content)
    upload_file(file_obj, stored_name)
    await file.close()

    task_id = str(uuid4())
    
    db_task = TaskHistory(id=task_id, filename=original_name, status="PENDING")
    db.add(db_task)
    db.commit()
    db.refresh(db_task)

    process_data_task.apply_async(args=[stored_name, task_id, original_name], task_id=task_id)

    return TaskSubmission(task_id=task_id, status="PENDING")

@router.get("/tasks/status/{task_id}", response_model=TaskStatus)
def get_task_status(task_id: str, db: Session = Depends(get_db)) -> TaskStatus:
    db_task = db.query(TaskHistory).filter(TaskHistory.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")

    response: dict[str, object] = {
        "task_id": task_id,
        "status": db_task.status,
    }

    if db_task.status == "SUCCESS":
        response["result"] = db_task.result_json
    elif db_task.status == "FAILURE":
        response["result"] = {"error": db_task.result_json.get("error") if db_task.result_json else "Unknown error"}

    return TaskStatus(**response)

@router.get("/tasks/history")
def get_task_history(db: Session = Depends(get_db)):
    tasks = db.query(TaskHistory).order_by(TaskHistory.created_at.desc()).all()
    return tasks

@router.websocket("/ws/tasks/{task_id}")
async def websocket_endpoint(websocket: WebSocket, task_id: str, db: Session = Depends(get_db)):
    await websocket.accept()
    try:
        while True:
            db.expire_all()
            db_task = db.query(TaskHistory).filter(TaskHistory.id == task_id).first()
            if not db_task:
                await websocket.send_json({"task_id": task_id, "status": "NOT_FOUND"})
                break
                
            response = {
                "task_id": task_id,
                "status": db_task.status,
            }
            if db_task.status == "SUCCESS":
                response["result"] = db_task.result_json
            elif db_task.status == "FAILURE":
                response["result"] = {"error": db_task.result_json.get("error") if db_task.result_json else "Unknown error"}
                
            await websocket.send_json(response)
            
            if db_task.status in ["SUCCESS", "FAILURE"]:
                break
                
            await asyncio.sleep(2)
    except WebSocketDisconnect:
        pass
