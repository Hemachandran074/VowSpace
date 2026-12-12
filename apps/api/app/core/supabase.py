from supabase import Client, create_client

from app.core.config import Settings
from app.core.errors import AppError


def get_supabase_admin(settings: Settings) -> Client:
    """Create a Supabase service-role client for server-side operations."""
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise AppError(
            status_code=503,
            code="SUPABASE_NOT_CONFIGURED",
            message="Supabase URL and service-role key must be configured in apps/api/.env.",
        )
    return create_client(settings.supabase_url, settings.supabase_service_role_key)
