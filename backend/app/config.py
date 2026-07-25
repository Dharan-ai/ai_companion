import os
from functools import lru_cache
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "")
    qdrant_url: str = os.getenv("QDRANT_URL", "")
    qdrant_api_key: str = os.getenv("QDRANT_API_KEY", "")
    qdrant_collection: str = os.getenv("QDRANT_COLLECTION", "school_documents")
    teacher_access_password: str = os.getenv("TEACHER_ACCESS_PASSWORD", "")
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./local_dev.db")
    jwt_secret: str = os.getenv("JWT_SECRET", "dev-only-insecure-secret-change-me")
    jwt_expire_hours: int = int(os.getenv("JWT_EXPIRE_HOURS", "12"))
    cors_origins: str = os.getenv("CORS_ORIGINS", "http://localhost:5173")
    chunk_size: int = int(os.getenv("CHUNK_SIZE", "1000"))
    chunk_overlap: int = int(os.getenv("CHUNK_OVERLAP", "150"))
    top_k: int = int(os.getenv("TOP_K", "5"))
    embedding_model: str = "gemini-embedding-001"
    embedding_dim: int = 3072
    generation_model: str = "gemini-3.1-flash-lite"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    class Config:
        env_file = ".env"


@lru_cache
def get_settings() -> Settings:
    return Settings()
