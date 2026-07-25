from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.config import get_settings
from app.db import get_db
from app.db_models import Student
from app.security import verify_password, create_access_token

router = APIRouter(prefix="/api/auth", tags=["auth"])
settings = get_settings()


class TeacherLoginRequest(BaseModel):
    password: str


class StudentLoginRequest(BaseModel):
    username: str
    password: str


@router.post("/teacher-login")
async def teacher_login(req: TeacherLoginRequest):
    if not settings.teacher_access_password or req.password != settings.teacher_access_password:
        raise HTTPException(status_code=401, detail="Invalid teacher access code")
    token = create_access_token({"role": "teacher"})
    return {"token": token, "role": "teacher"}


@router.post("/student-login")
async def student_login(req: StudentLoginRequest, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.username == req.username.strip().lower()).first()
    if not student or not verify_password(req.password, student.password_hash):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    token = create_access_token({
        "role": "student",
        "student_id": student.id,
        "username": student.username,
        "standard": student.standard,
    })
    return {
        "token": token,
        "role": "student",
        "standard": student.standard,
        "display_name": student.display_name or student.username,
    }
