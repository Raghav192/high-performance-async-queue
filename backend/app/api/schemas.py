from typing import Optional

from pydantic import BaseModel


class TaskSubmission(BaseModel):
    task_id: str
    status: str


class TaskStatus(BaseModel):
    task_id: str
    status: str
    result: Optional[dict] = None
