from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.config import get_settings
from app.core.errors import AppError
from app.routers import assets, designs, me, portal, venues, workspaces
from app.schemas.common import ApiResponse, ErrorDetail, ErrorResponse, HealthData

settings = get_settings()

app = FastAPI(title=settings.app_name, version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(AppError)
def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
    payload = ErrorResponse(error=ErrorDetail(code=exc.code, message=exc.message))
    return JSONResponse(status_code=exc.status_code, content=payload.model_dump())


@app.exception_handler(StarletteHTTPException)
def handle_http_exception(_request: Request, exc: StarletteHTTPException) -> JSONResponse:
    payload = ErrorResponse(
        error=ErrorDetail(code=f"HTTP_{exc.status_code}", message=str(exc.detail))
    )
    return JSONResponse(status_code=exc.status_code, content=payload.model_dump())


@app.exception_handler(RequestValidationError)
def handle_validation_error(_request: Request, exc: RequestValidationError) -> JSONResponse:
    first = exc.errors()[0] if exc.errors() else {"msg": "Validation error"}
    payload = ErrorResponse(
        error=ErrorDetail(code="VALIDATION_ERROR", message=str(first.get("msg", "Invalid input")))
    )
    return JSONResponse(status_code=422, content=payload.model_dump())


@app.get("/health", response_model=ApiResponse[HealthData], tags=["health"])
def health() -> ApiResponse[HealthData]:
    """Return service health status."""
    return ApiResponse(data=HealthData(status="ok"))


app.include_router(me.router)
app.include_router(workspaces.router)
app.include_router(assets.router)
app.include_router(venues.router)
app.include_router(designs.router)
app.include_router(portal.router)
