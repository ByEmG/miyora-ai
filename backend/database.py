import os
from supabase import create_client, Client
from datetime import datetime


_client: Client | None = None


def get_supabase() -> Client:
    global _client
    if _client is None:
        url = os.getenv("SUPABASE_URL", "")
        key = os.getenv("SUPABASE_KEY", "")
        if not url or not key:
            raise RuntimeError("Supabase credentials not configured")
        _client = create_client(url, key)
    return _client


async def save_diagnostic(
    email: str,
    quiz: dict,
    scan: dict | None,
    weather: dict,
    recommendation: str,
) -> dict:
    """Save an initial consultation diagnostic to Supabase."""
    db = get_supabase()
    record = {
        "email": email,
        "skin_type": quiz.get("skin_type"),
        "concern": quiz.get("concern"),
        "midday_feel": quiz.get("midday"),
        "current_routine": quiz.get("routine"),
        "environment": quiz.get("environment"),
        "scan_acne": str(scan.get("acne", "")) if scan else None,
        "scan_dark_spots": str(scan.get("dark_spots", "")) if scan else None,
        "scan_oiliness": str(scan.get("oiliness", "")) if scan else None,
        "scan_pores": str(scan.get("pores", "")) if scan else None,
        "scan_skin_tone": str(scan.get("skin_tone", "")) if scan else None,
        "scan_skin_age": str(scan.get("skin_age", "")) if scan else None,
        "weather_city": weather.get("city"),
        "weather_temp": str(weather.get("temp")),
        "weather_humidity": str(weather.get("humidity")),
        "weather_uv": str(weather.get("uv_index")),
        "weather_air_quality": weather.get("air_quality"),
        "recommendation": recommendation,
    }

    result = db.table("diagnostics").insert(record).execute()
    return result.data[0] if result.data else record


async def save_weekly_report(
    user_id: str,
    scan_results: dict,
    previous_scan: dict,
    changes: dict,
    report: str,
    week_number: int,
) -> dict:
    """Save a weekly scan report to Supabase."""
    db = get_supabase()
    record = {
        "user_id": user_id,
        "scan_results": scan_results,
        "previous_scan_results": previous_scan,
        "changes": changes,
        "report": report,
        "week_number": week_number,
    }

    result = db.table("weekly_reports").insert(record).execute()
    return result.data[0] if result.data else record


async def get_user_history(user_id: str) -> dict:
    """Fetch all diagnostics and weekly reports for a user."""
    db = get_supabase()

    diagnostics = (
        db.table("diagnostics")
        .select("*")
        .eq("email", user_id)
        .order("created_at", desc=True)
        .execute()
    )

    reports = (
        db.table("weekly_reports")
        .select("*")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .execute()
    )

    return {
        "diagnostics": diagnostics.data or [],
        "weekly_reports": reports.data or [],
    }


async def get_latest_scan(user_id: str) -> dict | None:
    """Get the most recent weekly scan for a user."""
    db = get_supabase()
    result = (
        db.table("weekly_reports")
        .select("*")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .limit(1)
        .execute()
    )
    if result.data:
        return result.data[0]
    return None


async def get_subscription(email: str) -> dict | None:
    """Get subscription info for a user by email."""
    db = get_supabase()
    result = (
        db.table("subscriptions")
        .select("*")
        .eq("email", email)
        .eq("status", "active")
        .limit(1)
        .execute()
    )
    if result.data:
        return result.data[0]
    return None
