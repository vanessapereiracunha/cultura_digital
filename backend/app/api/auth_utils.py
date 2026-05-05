from app.db.supabase import supabase


def extract_user_id_from_auth_header(auth_header: str | None) -> str | None:
    """Extract and validate user id from a Bearer JWT via Supabase Auth."""
    if not auth_header:
        return None

    if not auth_header.startswith("Bearer "):
        return None

    token = auth_header[7:].strip()
    if not token:
        return None

    try:
        if supabase is None:
            return None
        response = supabase.auth.get_user(token)
    except Exception:
        return None

    user = getattr(response, "user", None)
    if user is None and isinstance(response, dict):
        user = response.get("user")
    if user is None and hasattr(response, "model_dump"):
        dumped = response.model_dump()
        if isinstance(dumped, dict):
            user = dumped.get("user")

    user_id = getattr(user, "id", None)
    if user_id is None and isinstance(user, dict):
        user_id = user.get("id")

    if isinstance(user_id, str) and user_id.strip():
        return user_id

    return None
