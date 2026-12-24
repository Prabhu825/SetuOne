import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

def _default_sqlite_url() -> str:
    if os.getenv("VERCEL") or not os.access(".", os.W_OK):
        return "sqlite:////tmp/schemesetu_v3.db"
    return "sqlite:///./schemesetu_v3.db"

DATABASE_URL = os.getenv("DATABASE_URL") or _default_sqlite_url()
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
