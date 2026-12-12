from supabase import Client

from app.core.config import Settings
from app.core.errors import AppError


def create_signed_upload(
    sb: Client,
    settings: Settings,
    path: str,
) -> str:
    """Create a short-lived signed upload URL in the private assets bucket."""
    try:
        res = sb.storage.from_(settings.assets_bucket).create_signed_upload_url(path)
    except Exception as exc:
        raise AppError(502, "STORAGE_ERROR", f"Failed to create signed upload URL: {exc}") from exc

    signed_url = res.get("signed_url") or res.get("signedUrl") or res.get("url")
    if not isinstance(signed_url, str) or not signed_url:
        raise AppError(502, "STORAGE_ERROR", "Storage did not return a signed upload URL.")
    return signed_url


def create_signed_read_url(
    sb: Client,
    settings: Settings,
    path: str,
) -> str:
    """Create a 15-minute signed read URL for private storage files."""
    try:
        res = sb.storage.from_(settings.assets_bucket).create_signed_url(
            path,
            settings.signed_url_ttl_seconds,
        )
    except Exception as exc:
        raise AppError(502, "STORAGE_ERROR", f"Failed to sign asset read URL: {exc}") from exc

    signed_url = res.get("signedURL") or res.get("signed_url") or res.get("signedUrl")
    if not isinstance(signed_url, str) or not signed_url:
        raise AppError(502, "STORAGE_ERROR", "Storage did not return a signed read URL.")
    return signed_url


def download_storage_bytes(sb: Client, settings: Settings, path: str) -> bytes:
    """Download object bytes from private storage for validation."""
    try:
        data = sb.storage.from_(settings.assets_bucket).download(path)
    except Exception as exc:
        raise AppError(400, "UPLOAD_MISSING", f"Uploaded file not found at {path}.") from exc

    if not isinstance(data, (bytes, bytearray)):
        raise AppError(400, "UPLOAD_INVALID", "Unable to read uploaded file bytes.")
    return bytes(data)
