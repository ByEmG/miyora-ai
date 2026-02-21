import os
from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, UploadFile, File, Form, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import anthropic

from face_analyzer import analyze_face
from weather import get_city_from_ip, get_weather
from prompt import build_initial_prompt, build_weekly_prompt
from database import (
    save_diagnostic,
    save_weekly_report,
    get_user_history,
    get_latest_scan,
    get_subscription,
)
from email_sender import send_consultation_email, send_weekly_report_email
from stripe_handler import create_checkout_session, handle_webhook

app = FastAPI(title="Miyora AI Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        os.getenv("FRONTEND_URL", "http://localhost:3000"),
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

claude = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY", ""))


# ---------------------------------------------------------------------------
# POST /diagnose
# ---------------------------------------------------------------------------
@app.post("/diagnose")
async def diagnose(
    request: Request,
    email: str = Form(...),
    skin_type: str = Form(...),
    concern: str = Form(...),
    midday: str = Form(...),
    routine: str = Form(...),
    environment: str = Form(...),
    face_image: UploadFile | None = File(None),
):
    """Full initial consultation: quiz + optional face scan + weather -> Claude -> email."""
    quiz = {
        "skin_type": skin_type,
        "concern": concern,
        "midday": midday,
        "routine": routine,
        "environment": environment,
    }

    # 1. Face analysis (optional)
    scan_results = None
    if face_image:
        image_bytes = await face_image.read()
        if image_bytes:
            scan_results = await analyze_face(image_bytes)

    # 2. Weather from IP geolocation
    client_ip = request.client.host if request.client else None
    geo = await get_city_from_ip(client_ip)
    weather_data = await get_weather(geo["lat"], geo["lon"], geo["city"])

    # 3. Build prompt and call Claude
    prompt_text = build_initial_prompt(quiz, scan_results, weather_data)

    try:
        message = claude.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1024,
            messages=[{"role": "user", "content": prompt_text}],
        )
        recommendation = message.content[0].text
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI consultation failed: {e}")

    # 4. Save to Supabase
    try:
        await save_diagnostic(email, quiz, scan_results, weather_data, recommendation)
    except Exception as e:
        print(f"Database save warning: {e}")

    # 5. Send email
    try:
        await send_consultation_email(email, recommendation)
    except Exception as e:
        print(f"Email send warning: {e}")

    # 6. Return recommendation
    return {
        "recommendation": recommendation,
        "scan_results": scan_results,
        "weather": weather_data,
    }


# ---------------------------------------------------------------------------
# POST /weekly-scan
# ---------------------------------------------------------------------------
@app.post("/weekly-scan")
async def weekly_scan(
    request: Request,
    user_id: str = Form(...),
    email: str = Form(...),
    face_image: UploadFile = File(...),
):
    """Weekly scan: compare with previous, generate progress report."""
    # 1. Analyse face
    image_bytes = await face_image.read()
    scan_results = await analyze_face(image_bytes)
    if not scan_results:
        raise HTTPException(status_code=422, detail="Face analysis failed")

    # 2. Fetch previous scan
    previous = await get_latest_scan(user_id)
    previous_scan = previous.get("scan_results", {}) if previous else {}
    week_number = (previous.get("week_number", 0) + 1) if previous else 1

    # 3. Calculate changes
    changes = {}
    for key in ["acne", "dark_spots", "oiliness", "pores"]:
        current_val = scan_results.get(key, 0)
        prev_val = previous_scan.get(key, 0)
        diff = current_val - prev_val
        if abs(diff) < 2:
            changes[key] = "stable"
        elif diff < 0:
            changes[key] = "improved"
        else:
            changes[key] = "worsened"

    # 4. Weather
    client_ip = request.client.host if request.client else None
    geo = await get_city_from_ip(client_ip)
    weather_data = await get_weather(geo["lat"], geo["lon"], geo["city"])
    weather_summary = (
        f"{weather_data['temp']}°C, {weather_data['humidity']}% humidity, "
        f"UV {weather_data['uv_index']}, {weather_data['description']}"
    )

    # 5. Build prompt and call Claude
    prompt_text = build_weekly_prompt(
        changes=changes,
        current_scan=scan_results,
        previous_scan=previous_scan,
        weather_summary=weather_summary,
        city=geo["city"],
        routine="Current user routine",
        weeks_count=week_number,
    )

    try:
        message = claude.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1024,
            messages=[{"role": "user", "content": prompt_text}],
        )
        report = message.content[0].text
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Report generation failed: {e}")

    # 6. Save to Supabase
    try:
        await save_weekly_report(
            user_id, scan_results, previous_scan, changes, report, week_number
        )
    except Exception as e:
        print(f"Database save warning: {e}")

    # 7. Send email
    try:
        await send_weekly_report_email(email, report, week_number)
    except Exception as e:
        print(f"Email send warning: {e}")

    return {
        "report": report,
        "scan_results": scan_results,
        "changes": changes,
        "week_number": week_number,
    }


# ---------------------------------------------------------------------------
# POST /create-subscription
# ---------------------------------------------------------------------------
@app.post("/create-subscription")
async def create_subscription(email: str = Form(...), tier: str = Form(...)):
    """Create a Stripe checkout session for a subscription tier."""
    if tier not in ("essential", "premium"):
        raise HTTPException(status_code=400, detail="Invalid tier")

    url = await create_checkout_session(email, tier)
    if not url:
        raise HTTPException(status_code=502, detail="Failed to create checkout session")

    return {"checkout_url": url}


# ---------------------------------------------------------------------------
# POST /webhook/stripe
# ---------------------------------------------------------------------------
@app.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    """Handle Stripe webhook events."""
    payload = await request.body()
    sig = request.headers.get("stripe-signature", "")

    result = await handle_webhook(payload, sig)
    if result is None:
        return JSONResponse(status_code=400, content={"error": "Webhook failed"})

    # Update subscription in Supabase
    from database import get_supabase

    db = get_supabase()

    if result.get("status") == "active":
        db.table("subscriptions").upsert(
            {
                "email": result["email"],
                "stripe_customer_id": result["stripe_customer_id"],
                "tier": result["tier"],
                "status": "active",
            },
            on_conflict="email",
        ).execute()
    elif result.get("status") == "cancelled":
        db.table("subscriptions").update({"status": "cancelled"}).eq(
            "stripe_customer_id", result["stripe_customer_id"]
        ).execute()

    return {"status": "ok"}


# ---------------------------------------------------------------------------
# GET /user-history/{user_id}
# ---------------------------------------------------------------------------
@app.get("/user-history/{user_id}")
async def user_history(user_id: str):
    """Return all scans, reports, and recommendations for a user."""
    data = await get_user_history(user_id)
    return data


# ---------------------------------------------------------------------------
# Health check
# ---------------------------------------------------------------------------
@app.get("/health")
async def health():
    return {"status": "healthy", "service": "miyora-ai-backend"}
