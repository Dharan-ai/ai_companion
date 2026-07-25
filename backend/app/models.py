from pydantic import BaseModel
from typing import Optional


class ChatRequest(BaseModel):
    question: str
    standard: str  # e.g. "10" -- restricts answers to that class's materials
    subject_filter: Optional[str] = None  # e.g. "Science", further narrows within the standard


class Source(BaseModel):
    document_name: str
    subject: Optional[str] = None
    chunk_text: str
    page: Optional[int] = None
    score: float


class ChatResponse(BaseModel):
    answer: str
    sources: list[Source]


class DocumentInfo(BaseModel):
    document_id: str
    document_name: str
    standard: str
    subject: Optional[str] = None
    chunk_count: int


class UploadResponse(BaseModel):
    document_id: str
    document_name: str
    standard: str
    chunk_count: int
    message: str
