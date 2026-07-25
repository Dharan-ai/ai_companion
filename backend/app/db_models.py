import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.db import Base


def gen_id() -> str:
    return str(uuid.uuid4())


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Student(Base):
    __tablename__ = "students"

    id = Column(String, primary_key=True, default=gen_id)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    display_name = Column(String, nullable=True)
    standard = Column(String, nullable=False)  # "1".."12"
    created_at = Column(DateTime, default=utcnow)

    chat_logs = relationship("ChatLog", back_populates="student", cascade="all, delete-orphan")
    quiz_attempts = relationship("QuizAttempt", back_populates="student", cascade="all, delete-orphan")


class ChatLog(Base):
    __tablename__ = "chat_logs"

    id = Column(String, primary_key=True, default=gen_id)
    student_id = Column(String, ForeignKey("students.id"), nullable=False)
    standard = Column(String, nullable=False)
    subject = Column(String, nullable=True)
    question = Column(Text, nullable=False)
    created_at = Column(DateTime, default=utcnow)

    student = relationship("Student", back_populates="chat_logs")


class Quiz(Base):
    __tablename__ = "quizzes"

    id = Column(String, primary_key=True, default=gen_id)
    standard = Column(String, nullable=False)
    subject = Column(String, nullable=True)
    title = Column(String, nullable=False)
    questions = Column(JSON, nullable=False)  # [{question, options: [...], correct_index}, ...]
    created_at = Column(DateTime, default=utcnow)

    attempts = relationship("QuizAttempt", back_populates="quiz", cascade="all, delete-orphan")


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id = Column(String, primary_key=True, default=gen_id)
    quiz_id = Column(String, ForeignKey("quizzes.id"), nullable=False)
    student_id = Column(String, ForeignKey("students.id"), nullable=False)
    score = Column(Integer, nullable=False)
    total = Column(Integer, nullable=False)
    answers = Column(JSON, nullable=True)  # [selected_index, ...]
    submitted_at = Column(DateTime, default=utcnow)

    quiz = relationship("Quiz", back_populates="attempts")
    student = relationship("Student", back_populates="quiz_attempts")
