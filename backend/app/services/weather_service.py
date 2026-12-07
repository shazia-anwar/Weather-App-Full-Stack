import requests

from datetime import date, timedelta

GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"
WEATHER_URL = "https://api.open-meteo.com/v1/forecast"
HISTORICAL_WEATHER_URL = "https://archive-api.open-meteo.com/v1/archive"

def search_city(city):
    if not city or not city.strip():
        raise ValueError("City name is required")
    
    params = {
        "name": city,
        "count": 5,
        "language": "en",
        "format": "json"
    }
    
    try:
        response = requests.get(
            GEOCODING_URL,
            params=params,
            timeout=10
        )
        
        response.raise_for_status()
        data = response.json()
        
        return data.get("results", [])
    
    except requests.RequestException as error:
        raise RuntimeError(
            f"Unable to fetch location data: {error}"
        )

def get_current_weather(latitude, longitude):
    if not -90 <= latitude <= 90:
        raise ValueError("Invalid latitude")
    
    if not -180 <= longitude <= 180:
        raise ValueError("Invalid longitude")
    
    params = {
        "latitude": latitude,
        "longitude": longitude,
        "current": (
            "temperature_2m,"
            "relative_humidity_2m,"
            "apparent_temperature,"
            "precipitation,"
            "weather_code,"
            "wind_speed_10m"
        ),
        "timezone": "auto"
    }
    
    try:
        response = requests.get(
            WEATHER_URL,
            params=params,
            timeout=10
        )
        
        response.raise_for_status()
        return response.json()
    
    except requests.RequestException as error:
        raise RuntimeError(
            f"Unable to fetch current weather: {error}"
        )

def get_weather_forecast(latitude, longitude):
    if not -90 <= latitude <= 90:
        raise ValueError("Invalid latitude")
    
    if not -180 <= longitude <= 180:
        raise ValueError("Invalid longitude")
    
    params = {
        "latitude": latitude,
        "longitude": longitude,
        "daily": (
            "weather_code,"
            "temperature_2m_max,"
            "temperature_2m_min,"
            "precipitation_probability_max,"
            "sunrise,"
            "sunset"
        ),
        "forecast_days": 5,
        "timezone": "auto"
    }
    
    try:
        response = requests.get(
            WEATHER_URL,
            params=params,
            timeout=10
        )
        
        response.raise_for_status()
        return response.json()
    
    except requests.RequestException as error:
        raise RuntimeError(
            f"Unable to fetch weather forecast: {error}"
        )

# Get weather data for a selected date range
def get_weather_for_date_range(
    latitude,
    longitude,
    start_date,
    end_date
):
    if not -90 <= latitude <= 90:
        raise ValueError("Invalid latitude")
    
    if not -180 <= longitude <= 180:
        raise ValueError("Invalid longitude")
    
    if isinstance(start_date, str):
        start_date = date.fromisoformat(start_date)
    
    if isinstance(end_date, str):
        end_date = date.fromisoformat(end_date)
    
    if start_date > end_date:
        raise ValueError("Start date cannot be after end date")
    
    today = date.today()
    yesterday = today - timedelta(days=1)
    maximum_forecast_date = today + timedelta(days=15)
    
    if start_date < date(1940, 1, 1) and start_date <= yesterday:
        raise ValueError(
            "Historical weather data is available from 1940 onwards"
        )
    
    if end_date > maximum_forecast_date:
        raise ValueError(
            "Forecast data is available only up to 16 days including today"
        )
    
    weather_parts = []
    
    # Fetch historical weather data when the range includes past dates
    if start_date <= yesterday:
        historical_end = min(end_date, yesterday)
        
        historical_params = {
            "latitude": latitude,
            "longitude": longitude,
            "start_date": start_date.isoformat(),
            "end_date": historical_end.isoformat(),
            "daily": (
                "weather_code,"
                "temperature_2m_max,"
                "temperature_2m_min,"
                "precipitation_sum,"
                "sunrise,"
                "sunset"
            ),
            "timezone": "auto"
        }
        
        try:
            response = requests.get(
                HISTORICAL_WEATHER_URL,
                params=historical_params,
                timeout=10
            )
            
            response.raise_for_status()
            weather_parts.append(response.json())
        
        except requests.RequestException as error:
            raise RuntimeError(
                f"Unable to fetch historical weather: {error}"
            )
    
    # Fetch current and future weather data when required
    if end_date >= today:
        forecast_start = max(start_date, today)
        
        forecast_params = {
            "latitude": latitude,
            "longitude": longitude,
            "start_date": forecast_start.isoformat(),
            "end_date": end_date.isoformat(),
            "daily": (
                "weather_code,"
                "temperature_2m_max,"
                "temperature_2m_min,"
                "precipitation_sum,"
                "sunrise,"
                "sunset"
            ),
            "timezone": "auto"
        }
        
        try:
            response = requests.get(
                WEATHER_URL,
                params=forecast_params,
                timeout=10
            )
            
            response.raise_for_status()
            weather_parts.append(response.json())
        
        except requests.RequestException as error:
            raise RuntimeError(
                f"Unable to fetch forecast weather: {error}"
            )
    
    if not weather_parts:
        raise RuntimeError("No weather data was returned")
    
    # Combine historical and forecast data if both are present
    result = weather_parts[0]
    
    if len(weather_parts) > 1:
        historical_daily = weather_parts[0].get("daily", {})
        forecast_daily = weather_parts[1].get("daily", {})
        
        combined_daily = {}
        
        for key in historical_daily:
            if key in forecast_daily:
                combined_daily[key] = (
                    historical_daily[key] + forecast_daily[key]
                )
        
        result["daily"] = combined_daily
    
    return result
