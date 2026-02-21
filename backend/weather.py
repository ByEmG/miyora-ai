import httpx
import os


WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather"
AIR_QUALITY_URL = "http://api.openweathermap.org/data/2.5/air_pollution"
UV_URL = "https://api.openweathermap.org/data/2.5/uvi"
GEO_URL = "http://ip-api.com/json/"


async def get_city_from_ip(client_ip: str | None) -> dict:
    """Geolocate a user's city from their IP address."""
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            url = GEO_URL if not client_ip or client_ip == "127.0.0.1" else f"{GEO_URL}{client_ip}"
            response = await client.get(url)
            data = response.json()
            if data.get("status") == "success":
                return {
                    "city": data.get("city", "London"),
                    "lat": data.get("lat", 51.5074),
                    "lon": data.get("lon", -0.1278),
                }
    except Exception:
        pass
    return {"city": "London", "lat": 51.5074, "lon": -0.1278}


async def get_weather(lat: float, lon: float, city: str) -> dict:
    """Fetch current weather, UV index, and air quality for given coordinates."""
    api_key = os.getenv("OPENWEATHERMAP_API_KEY")
    if not api_key:
        return _default_weather(city)

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # Current weather
            weather_resp = await client.get(
                WEATHER_URL,
                params={
                    "lat": lat,
                    "lon": lon,
                    "appid": api_key,
                    "units": "metric",
                },
            )
            weather_data = weather_resp.json() if weather_resp.status_code == 200 else {}

            # Air quality
            air_resp = await client.get(
                AIR_QUALITY_URL,
                params={"lat": lat, "lon": lon, "appid": api_key},
            )
            air_data = air_resp.json() if air_resp.status_code == 200 else {}

        main = weather_data.get("main", {})
        weather_list = weather_data.get("weather", [{}])
        description = weather_list[0].get("description", "clear sky") if weather_list else "clear sky"

        # Parse air quality index (1=Good, 5=Very Poor)
        air_list = air_data.get("list", [{}])
        aqi = air_list[0].get("main", {}).get("aqi", 2) if air_list else 2
        aqi_labels = {1: "Good", 2: "Fair", 3: "Moderate", 4: "Poor", 5: "Very Poor"}

        # Estimate UV from weather conditions (openweathermap UV endpoint requires One Call API)
        cloud_cover = weather_data.get("clouds", {}).get("all", 50)
        estimated_uv = max(1, round(10 * (1 - cloud_cover / 100), 1))

        return {
            "city": city,
            "temp": round(main.get("temp", 15), 1),
            "humidity": main.get("humidity", 50),
            "uv_index": estimated_uv,
            "air_quality": aqi_labels.get(aqi, "Fair"),
            "description": description,
        }

    except Exception as e:
        print(f"Weather API error: {e}")
        return _default_weather(city)


def _default_weather(city: str) -> dict:
    return {
        "city": city,
        "temp": 15,
        "humidity": 60,
        "uv_index": 3,
        "air_quality": "Fair",
        "description": "partly cloudy",
    }
