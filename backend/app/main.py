from contextlib import asynccontextmanager
from time import sleep

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.config import settings
from app.database import Base, engine
from app.routers.health import health_router
from app.routers.subscriptions import router as subscriptions_router


def wait_for_database(attempts: int = 20) -> None:
    last_error: Exception | None = None
    for _ in range(attempts):
        try:
            with engine.connect() as connection:
                connection.execute(text("SELECT 1"))
            Base.metadata.create_all(bind=engine)
            return
        except Exception as error:  # noqa: BLE001 - startup retry across drivers
            last_error = error
            sleep(0.5)
    raise RuntimeError("Could not connect to the database") from last_error


@asynccontextmanager
async def lifespan(_app: FastAPI):
    wait_for_database()
    yield


app = FastAPI(title="Subscription Tracker API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, prefix="/api")
app.include_router(subscriptions_router, prefix="/api")
