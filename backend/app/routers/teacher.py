from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from sqlalchemy import func

from app.db import get_db
from app.db_models import Student, ChatLog, Quiz, QuizAttempt
from app.security import hash_password
from app.auth import require_teacher
from app.services import vectorstore

router = APIRouter(prefix="/api/teacher", tags=["teacher"])

VALID_STANDARDS = [str(i) for i in range(1, 13)]


class CreateStudentRequest(BaseModel):
    username: str
    password: str
    standard: str
    display_name: str | None = None


class StudentOut(BaseModel):
    id: str
    username: str
    display_name: str | None
    standard: str
    question_count: int
    last_active: str | None
    quiz_attempts: int
    average_score_pct: float | None

    class Config:
        from_attributes = True


@router.post("/students", dependencies=[Depends(require_teacher)])
async def create_student(req: CreateStudentRequest, db: Session = Depends(get_db)):
    if req.standard not in VALID_STANDARDS:
        raise HTTPException(400, "standard must be one of 1-12.")
    username = req.username.strip().lower()
    if not username or not req.password:
        raise HTTPException(400, "username and password are required.")
    if len(req.password) < 4:
        raise HTTPException(400, "Password should be at least 4 characters.")

    student = Student(
        username=username,
        password_hash=hash_password(req.password),
        display_name=req.display_name or None,
        standard=req.standard,
    )
    db.add(student)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, f"Username '{username}' is already taken.")
    db.refresh(student)
    return {"id": student.id, "username": student.username, "standard": student.standard}


@router.get("/students", dependencies=[Depends(require_teacher)])
async def list_students(standard: str | None = Query(default=None), db: Session = Depends(get_db)):
    query = db.query(Student)
    if standard:
        query = query.filter(Student.standard == standard)
    students = query.order_by(Student.username).all()

    results = []
    for s in students:
        question_count = db.query(func.count(ChatLog.id)).filter(ChatLog.student_id == s.id).scalar() or 0
        last_active_row = (
            db.query(func.max(ChatLog.created_at)).filter(ChatLog.student_id == s.id).scalar()
        )
        attempts = db.query(QuizAttempt).filter(QuizAttempt.student_id == s.id).all()
        quiz_attempts = len(attempts)
        avg_pct = None
        if attempts:
            pct_values = [a.score / a.total * 100 for a in attempts if a.total]
            if pct_values:
                avg_pct = round(sum(pct_values) / len(pct_values), 1)

        results.append({
            "id": s.id,
            "username": s.username,
            "display_name": s.display_name,
            "standard": s.standard,
            "question_count": question_count,
            "last_active": last_active_row.isoformat() if last_active_row else None,
            "quiz_attempts": quiz_attempts,
            "average_score_pct": avg_pct,
        })
    return results


@router.delete("/students/{student_id}", dependencies=[Depends(require_teacher)])
async def delete_student(student_id: str, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(404, "Student not found.")
    db.delete(student)
    db.commit()
    return {"message": "Student removed."}


@router.get("/dashboard", dependencies=[Depends(require_teacher)])
async def dashboard(standard: str | None = Query(default=None), db: Session = Depends(get_db)):
    student_query = db.query(Student)
    chat_query = db.query(ChatLog)
    quiz_query = db.query(Quiz)
    if standard:
        student_query = student_query.filter(Student.standard == standard)
        chat_query = chat_query.filter(ChatLog.standard == standard)
        quiz_query = quiz_query.filter(Quiz.standard == standard)

    student_count = student_query.count()
    question_count = chat_query.count()
    quizzes = quiz_query.all()
    quiz_ids = [q.id for q in quizzes]
    attempts = db.query(QuizAttempt).filter(QuizAttempt.quiz_id.in_(quiz_ids)).all() if quiz_ids else []
    avg_score_pct = None
    if attempts:
        pct_values = [a.score / a.total * 100 for a in attempts if a.total]
        if pct_values:
            avg_score_pct = round(sum(pct_values) / len(pct_values), 1)

    try:
        document_count = len(vectorstore.list_documents(standard=standard))
    except Exception:
        document_count = None

    return {
        "student_count": student_count,
        "question_count": question_count,
        "quiz_count": len(quizzes),
        "quiz_attempt_count": len(attempts),
        "average_quiz_score_pct": avg_score_pct,
        "document_count": document_count,
    }

@router.get("/quiz-overview", dependencies=[Depends(require_teacher)])
async def quiz_overview(standard: str = Query(...), db: Session = Depends(get_db)):
    if standard not in VALID_STANDARDS:
        raise HTTPException(400, "standard must be one of 1-12.")

    students = db.query(Student).filter(Student.standard == standard).order_by(Student.username).all()
    quizzes = db.query(Quiz).filter(Quiz.standard == standard).order_by(Quiz.created_at.desc()).all()

    result_quizzes = []
    for quiz in quizzes:
        attempts = db.query(QuizAttempt).filter(QuizAttempt.quiz_id == quiz.id).all()
        attempt_by_student = {a.student_id: a for a in attempts}
        student_rows = []
        for s in students:
            a = attempt_by_student.get(s.id)
            student_rows.append({
                "student_id": s.id,
                "username": s.username,
                "display_name": s.display_name,
                "attempted": a is not None,
                "score": a.score if a else None,
                "total": a.total if a else None,
            })
        result_quizzes.append({
            "quiz_id": quiz.id,
            "title": quiz.title,
            "subject": quiz.subject,
            "question_count": len(quiz.questions),
            "students": student_rows,
        })

    return {"standard": standard, "quizzes": result_quizzes}
