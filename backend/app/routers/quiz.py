from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.db import get_db
from app.db_models import Quiz, QuizAttempt, Student
from app.auth import require_teacher, get_current_user, CurrentUser
from app.services import vectorstore, llm

router = APIRouter(prefix="/api/quiz", tags=["quiz"])


class GenerateQuizRequest(BaseModel):
    standard: str
    subject: str | None = None
    num_questions: int = 5
    title: str | None = None


class SubmitQuizRequest(BaseModel):
    answers: list[int]


@router.post("/generate", dependencies=[Depends(require_teacher)])
async def generate_quiz(req: GenerateQuizRequest, db: Session = Depends(get_db)):
    num = max(1, min(req.num_questions, 15))
    try:
        chunks = vectorstore.get_sample_chunks(req.standard, req.subject, limit=40)
        questions = llm.generate_quiz(chunks, num, req.subject)
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(500, f"Quiz generation failed: {e}")

    quiz = Quiz(
        standard=req.standard,
        subject=req.subject,
        title=req.title or (f"{req.subject} Quiz" if req.subject else f"Standard {req.standard} Quiz"),
        questions=questions,
    )
    db.add(quiz)
    db.commit()
    db.refresh(quiz)
    return _quiz_out(quiz, include_answers=True)


@router.get("")
async def list_quizzes(standard: str = Query(...), db: Session = Depends(get_db),
                        user: CurrentUser = Depends(get_current_user)):
    if user.role == "student":
        standard = user.standard
    quizzes = db.query(Quiz).filter(Quiz.standard == standard).order_by(Quiz.created_at.desc()).all()
    return [
        {
            "id": q.id,
            "title": q.title,
            "subject": q.subject,
            "standard": q.standard,
            "question_count": len(q.questions),
            "created_at": q.created_at.isoformat() if q.created_at else None,
        }
        for q in quizzes
    ]


@router.get("/{quiz_id}")
async def get_quiz(quiz_id: str, db: Session = Depends(get_db),
                    user: CurrentUser = Depends(get_current_user)):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(404, "Quiz not found.")
    return _quiz_out(quiz, include_answers=(user.role == "teacher"))


@router.post("/{quiz_id}/submit")
async def submit_quiz(quiz_id: str, req: SubmitQuizRequest, db: Session = Depends(get_db),
                       user: CurrentUser = Depends(get_current_user)):
    if user.role != "student":
        raise HTTPException(403, "Only students can submit quiz attempts.")
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(404, "Quiz not found.")

    correct = 0
    for i, q in enumerate(quiz.questions):
        selected = req.answers[i] if i < len(req.answers) else None
        if selected == q["correct_index"]:
            correct += 1

    attempt = QuizAttempt(
        quiz_id=quiz.id,
        student_id=user.student_id,
        score=correct,
        total=len(quiz.questions),
        answers=req.answers,
    )
    db.add(attempt)
    db.commit()

    return {
        "score": correct,
        "total": len(quiz.questions),
        "correct_answers": [q["correct_index"] for q in quiz.questions],
    }


@router.delete("/{quiz_id}", dependencies=[Depends(require_teacher)])
async def delete_quiz(quiz_id: str, db: Session = Depends(get_db)):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(404, "Quiz not found.")
    db.delete(quiz)
    db.commit()
    return {"message": "Quiz deleted."}


def _quiz_out(quiz: Quiz, include_answers: bool):
    questions = quiz.questions
    if not include_answers:
        questions = [{"question": q["question"], "options": q["options"]} for q in questions]
    return {
        "id": quiz.id,
        "title": quiz.title,
        "subject": quiz.subject,
        "standard": quiz.standard,
        "questions": questions,
    }
