from typing import Literal

from pydantic import BaseModel


class ErrorDetail(BaseModel):
    """Structured error payload for API error responses."""

    code: str
    message: str


class ErrorResponse(BaseModel):
    """Standard API error envelope."""

    error: ErrorDetail


class ApiResponse[T](BaseModel):
    """Standard API success envelope."""

    data: T


class HealthData(BaseModel):
    """Health check response payload."""

    status: Literal["ok"]


class SignedUploadResponse(BaseModel):
    """Signed upload URL payload for private Supabase Storage."""

    signed_upload_url: str
    path: str
    expires_in_seconds: int = 900
