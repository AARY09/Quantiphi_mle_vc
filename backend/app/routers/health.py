from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import get_db
from app.config import settings

health_router = APIRouter()


@health_router.get("/health")
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    dialect = "postgres" if "postgres" in settings.database_url else "sqlite"
    return {"status": "ok", "database": dialect}
