import logging

from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.config import get_settings
from app.core.errors import AppError, error_body
from app.core.logging import configure_logging
from app.core.redis import close_redis
from app.modules.auth.routes import router as auth_router
from app.modules.campus.routes import router as campus_router
from app.modules.classroom.routes import router as classroom_router
from app.modules.health.routes import router as health_router
from app.websocket.chat import router as chat_router

configure_logging()
logger = logging.getLogger("pucit.api")
settings = get_settings()

app = FastAPI(
    title="PUCIT Classroom API",
    version="0.1.0",
    docs_url="/docs",
    openapi_url="/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(auth_router, prefix="/api/v1")
app.include_router(campus_router, prefix="/api/v1")
app.include_router(classroom_router, prefix="/api/v1")
app.include_router(chat_router)


@app.get("/media/{filename}")
async def media_file(filename: str):
    if "/" in filename or "\\" in filename or filename.startswith("."):
        raise AppError(404, "not_found", "That file was not found.")
    path = Path(get_settings().media_root) / filename
    if not path.is_file():
        raise AppError(404, "not_found", "That file was not found.")
    return FileResponse(path)


@app.on_event("shutdown")
async def shutdown() -> None:
    await close_redis()


@app.exception_handler(AppError)
async def app_error_handler(_: Request, exc: AppError) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content=error_body(exc.code, exc.message, exc.details))


@app.exception_handler(RequestValidationError)
async def validation_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content=error_body("validation_error", "Check the submitted fields.", exc.errors()),
    )


@app.exception_handler(StarletteHTTPException)
async def http_error_handler(_: Request, exc: StarletteHTTPException) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content=error_body("http_error", str(exc.detail)),
    )


@app.exception_handler(Exception)
async def unhandled_handler(_: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled error")
    return JSONResponse(status_code=500, content=error_body("internal_error", "Something went wrong."))
