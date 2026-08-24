from functools import lru_cache
from pathlib import Path
import os


class Settings:
    def __init__(self) -> None:
        self.cors_origins = [
            origin.strip()
            for origin in os.getenv("BACKEND_CORS_ORIGINS", "http://localhost:5173").split(",")
            if origin.strip()
        ]
        self.upload_dir = Path(os.getenv("UPLOAD_DIR", "backend/uploads"))
        self.celery_broker_url = os.getenv(
            "CELERY_BROKER_URL", "amqp://guest:guest@localhost:5672//"
        )
        self.celery_result_backend = os.getenv(
            "CELERY_RESULT_BACKEND", "redis://localhost:6379/0"
        )
        self.database_url = os.getenv(
            "DATABASE_URL", "postgresql://user:password@localhost:5432/taskqueue"
        )
        self.minio_url = os.getenv("MINIO_URL", "http://localhost:9000")
        self.minio_access_key = os.getenv("MINIO_ACCESS_KEY", "minioadmin")
        self.minio_secret_key = os.getenv("MINIO_SECRET_KEY", "minioadmin")
        self.minio_bucket = os.getenv("MINIO_BUCKET", "uploads")


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
