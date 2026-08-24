import boto3
import io
from app.core.config import settings

s3_client = boto3.client(
    "s3",
    endpoint_url=settings.minio_url,
    aws_access_key_id=settings.minio_access_key,
    aws_secret_access_key=settings.minio_secret_key,
    region_name="us-east-1",
)

def ensure_bucket_exists():
    try:
        s3_client.head_bucket(Bucket=settings.minio_bucket)
    except Exception:
        s3_client.create_bucket(Bucket=settings.minio_bucket)

def upload_file(file_obj, filename: str):
    ensure_bucket_exists()
    s3_client.upload_fileobj(file_obj, settings.minio_bucket, filename)

def download_file(filename: str) -> io.BytesIO:
    obj = io.BytesIO()
    s3_client.download_fileobj(settings.minio_bucket, filename, obj)
    obj.seek(0)
    return obj
