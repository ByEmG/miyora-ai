import httpx
import os
import base64
from io import BytesIO


FACEPP_DETECT_URL = "https://api-us.faceplusplus.com/faceanalyze/v2/skinanalyze"


async def analyze_face(image_bytes: bytes) -> dict | None:
    """Send face image to Face++ Skin Analyze API and return parsed results."""
    api_key = os.getenv("FACEPP_API_KEY")
    api_secret = os.getenv("FACEPP_API_SECRET")

    if not api_key or not api_secret:
        print("Face++ API credentials not configured")
        return None

    try:
        image_b64 = base64.b64encode(image_bytes).decode("utf-8")

        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                FACEPP_DETECT_URL,
                data={
                    "api_key": api_key,
                    "api_secret": api_secret,
                    "image_base64": image_b64,
                },
            )

        if response.status_code != 200:
            print(f"Face++ API error: {response.status_code} — {response.text}")
            return None

        data = response.json()
        result = data.get("result", {})
        face_info = result.get("face_info", {})

        return parse_skin_results(result, face_info)

    except Exception as e:
        print(f"Face analysis error: {e}")
        return None


def parse_skin_results(result: dict, face_info: dict) -> dict:
    """Parse Face++ skin analysis response into a standardised format."""
    # Extract scores from the result — Face++ returns various skin metrics
    acne = result.get("acne", {})
    dark_circle = result.get("dark_circle", {})
    skin_type_info = result.get("skin_type", {})

    acne_score = acne.get("score", 0) if isinstance(acne, dict) else 0
    dark_spots_score = dark_circle.get("score", 0) if isinstance(dark_circle, dict) else 0

    # Oiliness from skin type
    oiliness_score = 0
    if isinstance(skin_type_info, dict):
        details = skin_type_info.get("details", {})
        if isinstance(details, dict):
            oiliness_score = details.get("oily", 0)

    pore_info = result.get("pore", {})
    pore_score = pore_info.get("score", 0) if isinstance(pore_info, dict) else 0

    skin_color = result.get("skin_color", {})
    skin_tone_score = 0
    if isinstance(skin_color, dict):
        skin_tone_score = skin_color.get("uniformity", 50)

    skin_age = face_info.get("skin_age", "N/A") if isinstance(face_info, dict) else "N/A"

    return {
        "acne": round(acne_score, 1),
        "dark_spots": round(dark_spots_score, 1),
        "oiliness": round(oiliness_score, 1),
        "pores": round(pore_score, 1),
        "skin_tone": round(skin_tone_score, 1),
        "skin_age": skin_age,
    }
