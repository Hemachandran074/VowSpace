from typing import Annotated

from fastapi import Depends
from supabase import Client

from app.core.config import Settings, get_settings
from app.core.supabase import get_supabase_admin


def get_admin_db(settings: Annotated[Settings, Depends(get_settings)]) -> Client:
    """FastAPI dependency returning a configured Supabase client."""
    return get_supabase_admin(settings)
