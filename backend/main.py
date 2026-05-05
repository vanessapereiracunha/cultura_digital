# flake8: noqa: E402
from pathlib import Path

from dotenv import load_dotenv

from app.config import DATA_DIR

load_dotenv(dotenv_path=Path(__file__).with_name(".env"), override=False)

import logging
import os

import uvicorn
from app.api.routers.activity import activity_router
from app.api.routers.unit import unit_router
from app.api.routers.lesson_plan import lesson_plan_router
from app.api.routers.slides import slides_router
from app.api.routers.jobs import jobs_router
from app.api.routers.users import users_router
from app.api.routers.subjects import subjects_router
from app.api.routers.units_management import units_management_router
from app.api.routers.usage import usage_router
from app.api.routers.metrics import metrics_router
from app.api.routers.audit import audit_router
from app.api.routers.municipalities import municipalities_router
from app.api.middleware import (
    RequestIdMiddleware,
    RateLimitMiddleware,
    SecurityHeadersMiddleware,
    RequestHardeningMiddleware,
    InjectionProtectionMiddleware,
)
from app.domain.errors import AppError
from app.api.response_utils import error_response
from app.settings import init_settings
from app.security_config import SecurityConfig
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

app = FastAPI()

init_settings()

environment = os.getenv("ENVIRONMENT", "dev")  # Default to 'development' if not set
logger = logging.getLogger("uvicorn")

# Add custom middleware (order matters: innermost first)
app.add_middleware(RateLimitMiddleware)
app.add_middleware(RequestIdMiddleware)
app.add_middleware(RequestHardeningMiddleware)
app.add_middleware(InjectionProtectionMiddleware)
app.add_middleware(SecurityHeadersMiddleware)

# Configure CORS with security restrictions
cors_origins = SecurityConfig.validate_cors_origins()
logger.info(f"CORS configured for origins: {cors_origins}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,  # Restricted list instead of "*"
    allow_credentials=SecurityConfig.CORS_ALLOW_CREDENTIALS,
    allow_methods=SecurityConfig.CORS_ALLOW_METHODS,
    allow_headers=SecurityConfig.CORS_ALLOW_HEADERS,
    expose_headers=SecurityConfig.CORS_EXPOSE_HEADERS,
)


@app.exception_handler(AppError)
async def handle_app_error(request: Request, exc: AppError):
    """Handle application errors with sanitization"""
    request_id = getattr(request.state, "request_id", "unknown")
    
    # In production, don't expose internal details
    if SecurityConfig.is_prod():
        # Log the full error server-side
        logger.error(f"[{request_id}] {exc.error_code}: {exc.message}", exc_info=exc)
        # But return generic message to client
        if exc.status_code == 500:
            message = "An internal error occurred"
        else:
            message = exc.message
    else:
        message = exc.message
    
    response_obj = error_response(
        error_code=exc.error_code,
        message=message,
        status_code=exc.status_code,
        details=exc.details,
        request_id=request_id,
    )
    return JSONResponse(
        status_code=exc.status_code,
        content=response_obj.model_dump(mode="json"),
    )


def mount_static_files(directory, path):
    if os.path.exists(directory):
        logger.info(f"Mounting static files '{directory}' at '{path}'")
        app.mount(
            path,
            StaticFiles(directory=directory, check_dir=False),
            name=f"{directory}-static",
        )


# Mount the data files to serve the file viewer
mount_static_files(DATA_DIR, "/api/files/data")
# Mount the output files from tools
mount_static_files("output", "/api/files/output")


# v1 API routes (novo protocolo)
app.include_router(activity_router, prefix="/api/v1/materials/activity")
app.include_router(unit_router, prefix="/api/v1/units")
app.include_router(lesson_plan_router, prefix="/api/v1/materials")
app.include_router(slides_router, prefix="/api/v1/materials/slides")
app.include_router(jobs_router, prefix="/api/v1/jobs")
app.include_router(users_router, prefix="/api/v1/users")
app.include_router(subjects_router, prefix="/api/v1/subjects")
app.include_router(units_management_router, prefix="/api/v1/units")
app.include_router(usage_router, prefix="/api/v1/usage")
app.include_router(metrics_router, prefix="/api/v1/metrics")
app.include_router(audit_router, prefix="/api/v1/audit")
app.include_router(municipalities_router, prefix="/api/v1/municipalities")

if os.path.exists("static"):
    app.mount("/", StaticFiles(directory="static", html=True), name="static")

if __name__ == "__main__":
    app_host = os.getenv("APP_HOST", "0.0.0.0")
    app_port = int(os.getenv("APP_PORT", "8000"))
    reload = True if environment == "dev" else False

    uvicorn.run(app="main:app", host=app_host, port=app_port, reload=reload)
