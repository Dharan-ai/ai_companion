from dataclasses import dataclass
from fastapi import Header, HTTPException
from app.security import decode_access_token


@dataclass
class CurrentUser:
    role: str  # "teacher" | "student"
    student_id: str | None = None
    username: str | None = None
    standard: str | None = None


def _extract_token(authorization: str) -> str | None:
    if not authorization:
        return None
    parts = authorization.split(" ", 1)
    if len(parts) == 2 and parts[0].lower() == "bearer":
        return parts[1]
    return authorization  # allow raw token too, just in case


def get_current_user(authorization: str = Header(default="")) -> CurrentUser:
    token = _extract_token(authorization)
    payload = decode_access_token(token) if token else None
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired session. Please log in again.")
    return CurrentUser(
        role=payload.get("role"),
        student_id=payload.get("student_id"),
        username=payload.get("username"),
        standard=payload.get("standard"),
    )


def require_teacher(authorization: str = Header(default="")) -> CurrentUser:
    user = get_current_user(authorization)
    if user.role != "teacher":
        raise HTTPException(status_code=403, detail="This action requires a teacher login")
    return user
