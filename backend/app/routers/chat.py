from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.models import ChatRequest, ChatResponse, Source
from app.services import vectorstore, llm
from app.auth import get_current_user, CurrentUser
from app.db import get_db
from app.db_models import ChatLog
from app.config import get_settings

router = APIRouter(prefix="/api", tags=["chat"])
settings = get_settings()


@router.post("/chat", response_model=ChatResponse)
async def chat(
    req: ChatRequest,
    user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    question = req.question.strip()
    if not question:
        raise HTTPException(400, "Question cannot be empty.")

    standard = user.standard if user.role == "student" else req.standard

    try:
        query_vector = llm.embed_query(question)
        hits = vectorstore.search(query_vector, settings.top_k, standard, req.subject_filter)
    except Exception as e:
        raise HTTPException(500, f"Search failed: {e}")

    sources = [
        Source(
            document_name=h.payload.get("document_name", "unknown"),
            subject=h.payload.get("subject"),
            chunk_text=h.payload.get("text", ""),
            page=h.payload.get("page"),
            score=h.score,
        )
        for h in hits
    ]

    try:
        answer = llm.generate_answer(question, [s.chunk_text for s in sources])
    except Exception as e:
        raise HTTPException(500, f"Answer generation failed: {e}")

    if user.role == "student" and user.student_id:
        try:
            db.add(ChatLog(
                student_id=user.student_id,
                standard=standard,
                subject=req.subject_filter,
                question=question,
            ))
            db.commit()
        except Exception:
            db.rollback()  # never fail the chat response just because logging failed

    return ChatResponse(answer=answer, sources=sources)
