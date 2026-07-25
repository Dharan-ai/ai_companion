import uuid
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException

from app.services import document_processor, vectorstore, llm
from app.models import UploadResponse
from app.auth import require_teacher
from app.config import get_settings

router = APIRouter(prefix="/api", tags=["upload"])
settings = get_settings()

ALLOWED_EXT = {"pdf", "docx", "pptx", "txt", "md"}
MAX_FILE_MB = 25


@router.post("/upload", response_model=UploadResponse, dependencies=[Depends(require_teacher)])
async def upload_document(
    file: UploadFile = File(...),
    standard: str = Form(...),
    subject: str = Form(default=""),
):
    if standard not in vectorstore.VALID_STANDARDS:
        raise HTTPException(400, "standard must be one of 1-12.")

    ext = file.filename.lower().rsplit(".", 1)[-1] if "." in file.filename else ""
    if ext not in ALLOWED_EXT:
        raise HTTPException(400, f"Unsupported file type .{ext}. Allowed: {', '.join(sorted(ALLOWED_EXT))}")

    file_bytes = await file.read()
    if len(file_bytes) > MAX_FILE_MB * 1024 * 1024:
        raise HTTPException(400, f"File too large. Limit is {MAX_FILE_MB} MB.")

    try:
        pages = document_processor.extract_text_by_page(file.filename, file_bytes)
    except ValueError as e:
        raise HTTPException(400, str(e))

    if not pages:
        raise HTTPException(400, "Could not extract any text from this file (it may be a scanned/image PDF).")

    chunks = document_processor.chunk_pages(pages, settings.chunk_size, settings.chunk_overlap)
    if not chunks:
        raise HTTPException(400, "No usable text found after processing.")

    try:
        vectorstore.ensure_collection()

        document_id = str(uuid.uuid4())
        batch_size = 50
        for i in range(0, len(chunks), batch_size):
            batch = chunks[i:i + batch_size]
            vectors = llm.embed_texts([c["text"] for c in batch])
            vectorstore.upsert_chunks(
                document_id=document_id,
                document_name=file.filename,
                standard=standard,
                subject=subject or None,
                chunks=batch,
                vectors=vectors,
            )
    except Exception as e:
        raise HTTPException(500, f"Upload failed while embedding/indexing: {e}")

    return UploadResponse(
        document_id=document_id,
        document_name=file.filename,
        standard=standard,
        chunk_count=len(chunks),
        message=f"Uploaded and indexed {len(chunks)} chunks from {file.filename}.",
    )
