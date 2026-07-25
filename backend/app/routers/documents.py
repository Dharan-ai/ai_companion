from fastapi import APIRouter, Depends, HTTPException, Query

from app.models import DocumentInfo
from app.services import vectorstore
from app.auth import get_current_user, require_teacher

router = APIRouter(prefix="/api", tags=["documents"])


@router.get("/documents", response_model=list[DocumentInfo])
async def get_documents(standard: str | None = Query(default=None),
                         user=Depends(get_current_user)):
    if user.role == "student":
        standard = user.standard
    try:
        return vectorstore.list_documents(standard=standard)
    except Exception as e:
        raise HTTPException(500, f"Could not reach the vector database: {e}")


@router.get("/standards", dependencies=[Depends(require_teacher)])
async def get_standards():
    """Returns how many documents exist per class (1-12), so the classroom picker
    can show which classes already have materials."""
    try:
        docs = vectorstore.list_documents()
    except Exception as e:
        raise HTTPException(500, f"Could not reach the vector database: {e}")
    counts: dict[str, int] = {}
    for doc in docs:
        std = doc.get("standard")
        if std:
            counts[std] = counts.get(std, 0) + 1
    return counts


@router.delete("/documents/{document_id}", dependencies=[Depends(require_teacher)])
async def delete_document(document_id: str):
    try:
        vectorstore.delete_document(document_id)
    except Exception as e:
        raise HTTPException(500, f"Could not delete document: {e}")
    return {"message": "Document deleted."}
