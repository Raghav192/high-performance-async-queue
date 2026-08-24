from __future__ import annotations
import time
from celery import Celery
from sqlalchemy.orm import Session
from datetime import datetime
import pytz

from app.core.config import settings
from app.core.processor import process_csv_file
from app.core.storage import download_file
from app.db.database import SessionLocal
from app.db.models import TaskHistory

celery_app = Celery(
    "async_task_queue",
    broker=settings.celery_broker_url,
    backend=settings.celery_result_backend,
)

celery_app.conf.task_track_started = True

@celery_app.task(bind=True, name="app.core.celery_worker.process_data_task", max_retries=3, default_retry_delay=5)
def process_data_task(self, stored_name: str, task_id: str, original_name: str) -> dict:
    db: Session = SessionLocal()
    try:
        # Update state to PROCESSING
        db_task = db.query(TaskHistory).filter(TaskHistory.id == task_id).first()
        if db_task:
            db_task.status = "PROCESSING"
            db.commit()
            
        self.update_state(state="PROCESSING", meta={"filename": original_name, "message": "Downloading from MinIO"})
        
        # Download from MinIO
        file_obj = download_file(stored_name)
        
        self.update_state(state="PROCESSING", meta={"filename": original_name, "message": "Analyzing data"})
        time.sleep(2) # Artificial delay for demonstration
        
        result = process_csv_file(file_obj, original_name)
        
        # Update DB on success
        if db_task:
            db_task.status = "SUCCESS"
            db_task.result_json = result
            db_task.completed_at = datetime.now(pytz.utc)
            db.commit()
            
        return result
    except Exception as exc:
        db.rollback()
        if db_task:
            db_task.status = "FAILURE"
            db_task.result_json = {"error": str(exc)}
            db_task.completed_at = datetime.now(pytz.utc)
            db.commit()
        # Retry with exponential backoff if it's an unexpected error (like network issue)
        raise self.retry(exc=exc)
    finally:
        db.close()
