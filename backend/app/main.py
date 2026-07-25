from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import upload, chat, documents, auth as auth_router, teacher, quiz
from app.services import vectorstore
from app.db import create_all_tables

settings = get_settings()

app = FastAPI(title="School RAG Assistant API")


@app.on_event("startup")
async def on_startup():
    vectorstore.ensure_collection()
    create_all_tables()

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router)
app.include_router(chat.router)
app.include_router(documents.router)
app.include_router(auth_router.router)
app.include_router(teacher.router)
app.include_router(quiz.router)


@app.get("/")
async def root():
    return {"status": "ok", "service": "School RAG Assistant API"}


@app.get("/health")
async def health():
    return {"status": "healthy"}
