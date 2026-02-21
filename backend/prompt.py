INITIAL_CONSULTATION_PROMPT = """You are the AI skin consultant for Miyora AI, a premium intelligent \
skincare brand based in London.

Tone: warm, expert, confident, specific. Never generic.
Every recommendation must feel written exclusively for this person.

Self-reported profile:
- Skin type: {skin_type}
- Main concern: {concern}
- Midday feel: {midday}
- Current routine: {routine}
- Environment: {environment}

{scan_section}

Today's weather in {city}:
- Temperature: {temp}°C
- Humidity: {humidity}%
- UV Index: {uv_index}
- Air quality: {air_quality}
- Conditions: {weather_description}

{scan_note}

Respond with exactly this format:

OPENING: [2 sentences showing you understand their skin]

STEP 1 — [Product type]: [Why this, why now, why for them]

STEP 2 — [Product type]: [Why this, why now, why for them]

STEP 3 — [Product type]: [Why this, why now, why for them]

HABIT: [One specific lifestyle tip for their environment]

CLOSING: [One personal motivating sentence]"""


WEEKLY_REPORT_PROMPT = """You are delivering a weekly skin progress report for Miyora AI.

This week in {city}: {weekly_weather_summary}

Skin changes this week:
- Acne: {acne_change} ({acne_previous} → {acne_current})
- Dark spots: {spots_change} ({spots_previous} → {spots_current})
- Oiliness: {oiliness_change} ({oiliness_previous} → {oiliness_current})
- Pores: {pores_change} ({pores_previous} → {pores_current})

Current routine: {routine}
Weeks tracked: {weeks_count}

Respond with exactly this format:

PROGRESS: [What genuinely improved and why]

CONCERN: [What needs attention and why]

ADJUST: [One specific routine change to make this week]

FOCUS: [One product to prioritise and exactly why]

NEXT WEEK: [What to watch for based on forecast]"""


def build_initial_prompt(
    quiz: dict,
    scan: dict | None,
    weather: dict,
) -> str:
    if scan:
        scan_section = f"""AI Face Scan Results:
- Acne level: {scan.get('acne', 'N/A')}
- Dark spots: {scan.get('dark_spots', 'N/A')}
- Oiliness: {scan.get('oiliness', 'N/A')}
- Pore visibility: {scan.get('pores', 'N/A')}
- Skin tone evenness: {scan.get('skin_tone', 'N/A')}
- Estimated skin age: {scan.get('skin_age', 'N/A')}"""
        scan_note = "Note differences between self-reported data and scan results. Address them sensitively."
    else:
        scan_section = "No face scan was provided. Base recommendations on self-reported data and weather."
        scan_note = ""

    return INITIAL_CONSULTATION_PROMPT.format(
        skin_type=quiz.get("skin_type", "Not specified"),
        concern=quiz.get("concern", "Not specified"),
        midday=quiz.get("midday", "Not specified"),
        routine=quiz.get("routine", "Not specified"),
        environment=quiz.get("environment", "Not specified"),
        scan_section=scan_section,
        scan_note=scan_note,
        city=weather.get("city", "London"),
        temp=weather.get("temp", "N/A"),
        humidity=weather.get("humidity", "N/A"),
        uv_index=weather.get("uv_index", "N/A"),
        air_quality=weather.get("air_quality", "N/A"),
        weather_description=weather.get("description", "N/A"),
    )


def build_weekly_prompt(
    changes: dict,
    current_scan: dict,
    previous_scan: dict,
    weather_summary: str,
    city: str,
    routine: str,
    weeks_count: int,
) -> str:
    def direction(current_val: float, previous_val: float) -> str:
        diff = current_val - previous_val
        if abs(diff) < 2:
            return "stable"
        return "improved" if diff < 0 else "worsened"

    return WEEKLY_REPORT_PROMPT.format(
        city=city,
        weekly_weather_summary=weather_summary,
        acne_change=direction(
            current_scan.get("acne", 0), previous_scan.get("acne", 0)
        ),
        acne_previous=previous_scan.get("acne", "N/A"),
        acne_current=current_scan.get("acne", "N/A"),
        spots_change=direction(
            current_scan.get("dark_spots", 0), previous_scan.get("dark_spots", 0)
        ),
        spots_previous=previous_scan.get("dark_spots", "N/A"),
        spots_current=current_scan.get("dark_spots", "N/A"),
        oiliness_change=direction(
            current_scan.get("oiliness", 0), previous_scan.get("oiliness", 0)
        ),
        oiliness_previous=previous_scan.get("oiliness", "N/A"),
        oiliness_current=current_scan.get("oiliness", "N/A"),
        pores_change=direction(
            current_scan.get("pores", 0), previous_scan.get("pores", 0)
        ),
        pores_previous=previous_scan.get("pores", "N/A"),
        pores_current=current_scan.get("pores", "N/A"),
        routine=routine,
        weeks_count=weeks_count,
    )
