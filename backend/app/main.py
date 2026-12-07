import json
import csv
import io
import xml.etree.ElementTree as ET

from fastapi.middleware.cors import CORSMiddleware
from datetime import date

from fastapi import FastAPI, HTTPException, Response
from pydantic import BaseModel, Field

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle)

from app.database import get_db_connection
from app.services.weather_service import (search_city,get_current_weather,get_weather_forecast,get_weather_for_date_range)

app = FastAPI(
    title="Weather App API",
    description="Weather information and forecast service",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request model for saving and updating weather records
class WeatherRecord(BaseModel):
    city: str
    country: str | None = None
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    start_date: date
    end_date: date
    weather_data: dict | None = None

# Request model for fetching and saving weather
class WeatherSaveRequest(BaseModel):
    city: str
    start_date: date
    end_date: date
    country: str | None = None
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)

# Check date range
def validate_dates(start_date, end_date):
    if start_date > end_date:
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date"
        )

# Convert database JSON string into Python dictionary
def convert_record(record):
    if record and isinstance(record["weather_data"], str):
        record["weather_data"] = json.loads(record["weather_data"])
    
    return record

# Convert dictionary and list data into XML
def dict_to_xml(parent, data):
    if isinstance(data, dict):
        for key, value in data.items():
            child = ET.SubElement(parent, str(key))
            dict_to_xml(child, value)
    
    elif isinstance(data, list):
        for item in data:
            child = ET.SubElement(parent, "item")
            dict_to_xml(child, item)
    
    elif data is not None:
        parent.text = str(data)

@app.get("/")
def home():
    return {
        "message": "Weather App API is running!"
    }

# Search city
@app.get("/weather/location")
def get_location(city: str):
    try:
        results = search_city(city)
        
        if not results:
            raise HTTPException(
                status_code=404,
                detail="City not found"
            )
        
        return {
            "city": city,
            "locations": results
        }
    
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    
    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error))

# Get current weather
@app.get("/weather/current")
def current_weather(latitude: float, longitude: float):
    try:
        return get_current_weather(latitude, longitude)
    
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    
    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error))

# Get 5-day forecast
@app.get("/weather/forecast")
def weather_forecast(latitude: float, longitude: float):
    try:
        return get_weather_forecast(latitude, longitude)
    
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    
    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error))

# Fetch actual weather data and save it in MySQL
@app.post("/weather/save")
def save_weather_by_city(request: WeatherSaveRequest):
    validate_dates(request.start_date, request.end_date)
    
    try:
        # Use GPS coordinates directly when provided
        if request.latitude is not None and request.longitude is not None:
            latitude = request.latitude
            longitude = request.longitude
            city = request.city
            country = request.country
        
        elif request.latitude is None and request.longitude is None:
            # Find city location
            locations = search_city(request.city)
            
            if not locations:
                raise HTTPException(
                    status_code=404,
                    detail="City not found"
                )
            
            location = locations[0]
            
            latitude = location["latitude"]
            longitude = location["longitude"]
            city = location["name"]
            country = location.get("country")
        
        else:
            raise HTTPException(
                status_code=400,
                detail="Both latitude and longitude must be provided"
            )
        
        # Fetch weather data for selected dates
        weather_data = get_weather_for_date_range(
            latitude,
            longitude,
            request.start_date,
            request.end_date
        )
        
        # Save weather data
        connection = get_db_connection()
        
        try:
            cursor = connection.cursor()
            
            query = """
                INSERT INTO weather_records
                (city, country, latitude, longitude,
                start_date, end_date, weather_data)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """
            
            values = (
                city,
                country,
                latitude,
                longitude,
                request.start_date,
                request.end_date,
                json.dumps(weather_data)
            )
            
            cursor.execute(query, values)
            connection.commit()
            
            record_id = cursor.lastrowid
            
            return {
                "message": "Weather data fetched and saved successfully",
                "id": record_id,
                "city": city,
                "country": country,
                "start_date": request.start_date,
                "end_date": request.end_date,
                "weather_data": weather_data
            }
        
        except Exception as error:
            connection.rollback()
            
            raise HTTPException(
                status_code=500,
                detail=f"Unable to save weather data: {error}"
            )
        
        finally:
            connection.close()
    
    except HTTPException:
        raise
    
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    
    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error))

# CREATE - Save weather record manually
@app.post("/weather/records")
def create_weather_record(record: WeatherRecord):
    validate_dates(record.start_date, record.end_date)
    
    connection = get_db_connection()
    
    try:
        cursor = connection.cursor()
        
        query = """
            INSERT INTO weather_records
            (city, country, latitude, longitude,
            start_date, end_date, weather_data)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        
        values = (
            record.city,
            record.country,
            record.latitude,
            record.longitude,
            record.start_date,
            record.end_date,
            json.dumps(record.weather_data)
            if record.weather_data is not None else None
        )
        
        cursor.execute(query, values)
        connection.commit()
        
        record_id = cursor.lastrowid
        
        return {
            "message": "Weather record saved successfully",
            "id": record_id
        }
    
    except Exception as error:
        connection.rollback()
        raise HTTPException(status_code=500, detail=str(error))
    
    finally:
        connection.close()

# READ - Get all saved weather records
@app.get("/weather/records")
def get_all_weather_records():
    connection = get_db_connection()
    
    try:
        cursor = connection.cursor()
        
        cursor.execute(
            "SELECT * FROM weather_records ORDER BY id DESC"
        )
        
        records = cursor.fetchall()
        
        return [convert_record(record) for record in records]
    
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))
    
    finally:
        connection.close()

# READ - Get one weather record
@app.get("/weather/records/{record_id}")
def get_weather_record(record_id: int):
    connection = get_db_connection()
    
    try:
        cursor = connection.cursor()
        
        cursor.execute(
            "SELECT * FROM weather_records WHERE id = %s",
            (record_id,)
        )
        
        record = cursor.fetchone()
        
        if not record:
            raise HTTPException(
                status_code=404,
                detail="Weather record not found"
            )
        
        return convert_record(record)
    
    except HTTPException:
        raise
    
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))
    
    finally:
        connection.close()

# UPDATE - Update an existing weather record
@app.put("/weather/records/{record_id}")
def update_weather_record(record_id: int, record: WeatherRecord):
    validate_dates(record.start_date, record.end_date)
    
    connection = get_db_connection()
    
    try:
        cursor = connection.cursor()
        
        cursor.execute(
            "SELECT id FROM weather_records WHERE id = %s",
            (record_id,)
        )
        
        existing_record = cursor.fetchone()
        
        if not existing_record:
            raise HTTPException(
                status_code=404,
                detail="Weather record not found"
            )
        
        query = """
            UPDATE weather_records
            SET city = %s,
                country = %s,
                latitude = %s,
                longitude = %s,
                start_date = %s,
                end_date = %s,
                weather_data = %s
            WHERE id = %s
        """
        
        values = (
            record.city,
            record.country,
            record.latitude,
            record.longitude,
            record.start_date,
            record.end_date,
            json.dumps(record.weather_data)
            if record.weather_data is not None else None,
            record_id
        )
        
        cursor.execute(query, values)
        connection.commit()
        
        return {
            "message": "Weather record updated successfully",
            "id": record_id
        }
    
    except HTTPException:
        raise
    
    except Exception as error:
        connection.rollback()
        raise HTTPException(status_code=500, detail=str(error))
    
    finally:
        connection.close()

# DELETE - Delete a weather record
@app.delete("/weather/records/{record_id}")
def delete_weather_record(record_id: int):
    connection = get_db_connection()
    
    try:
        cursor = connection.cursor()
        
        cursor.execute(
            "DELETE FROM weather_records WHERE id = %s",
            (record_id,)
        )
        
        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Weather record not found"
            )
        
        connection.commit()
        
        return {
            "message": "Weather record deleted successfully",
            "id": record_id
        }
    
    except HTTPException:
        raise
    
    except Exception as error:
        connection.rollback()
        raise HTTPException(status_code=500, detail=str(error))
    
    finally:
        connection.close()

# EXPORT - Download weather record in different formats
@app.get("/weather/records/{record_id}/export")
def export_weather_record(record_id: int, format: str = "json"):
    format = format.lower()
    
    allowed_formats = ["json", "xml", "csv", "pdf", "markdown"]
    
    if format not in allowed_formats:
        raise HTTPException(
            status_code=400,
            detail="Supported formats: json, xml, csv, pdf, markdown"
        )
    
    connection = get_db_connection()
    
    try:
        cursor = connection.cursor()
        
        cursor.execute(
            "SELECT * FROM weather_records WHERE id = %s",
            (record_id,)
        )
        
        record = cursor.fetchone()
        
        if not record:
            raise HTTPException(
                status_code=404,
                detail="Weather record not found"
            )
        
        record = convert_record(record)
        weather_data = record.get("weather_data") or {}
        daily = weather_data.get("daily", {})
        
        dates = daily.get("time", [])
        weather_codes = daily.get("weather_code", [])
        max_temps = daily.get("temperature_2m_max", [])
        min_temps = daily.get("temperature_2m_min", [])
        rainfall = daily.get("precipitation_sum", [])
        
        # JSON
        if format == "json":
            content = json.dumps(record, indent=4, default=str)
            media_type = "application/json"
        
        # XML
        elif format == "xml":
            root = ET.Element("weather_record")
            dict_to_xml(root, record)
            
            content = ET.tostring(
                root,
                encoding="unicode"
            )
            
            media_type = "application/xml"
        
        # CSV
        elif format == "csv":
            output = io.StringIO()
            writer = csv.writer(output)
            
            writer.writerow([
                "City",
                "Country",
                "Latitude",
                "Longitude",
                "Date",
                "Weather Code",
                "Maximum Temperature",
                "Minimum Temperature",
                "Precipitation"
            ])
            
            for i in range(len(dates)):
                writer.writerow([
                    record["city"],
                    record["country"],
                    record["latitude"],
                    record["longitude"],
                    dates[i],
                    weather_codes[i] if i < len(weather_codes) else "",
                    max_temps[i] if i < len(max_temps) else "",
                    min_temps[i] if i < len(min_temps) else "",
                    rainfall[i] if i < len(rainfall) else ""
                ])
            
            content = output.getvalue()
            media_type = "text/csv"
        
        # MARKDOWN
        elif format == "markdown":
            content = f"""# Weather Report

## Location Details

- City: {record['city']}
- Country: {record['country']}
- Latitude: {record['latitude']}
- Longitude: {record['longitude']}
- Start Date: {record['start_date']}
- End Date: {record['end_date']}

## Daily Weather Forecast

| Date | Weather Code | Max Temperature | Min Temperature | Precipitation |
|---|---|---|---|---|
"""

            for i in range(len(dates)):
                code = weather_codes[i] if i < len(weather_codes) else ""
                maximum = max_temps[i] if i < len(max_temps) else ""
                minimum = min_temps[i] if i < len(min_temps) else ""
                rain = rainfall[i] if i < len(rainfall) else ""
                
                content += (
                    f"| {dates[i]} | {code} | {maximum} | "
                    f"{minimum} | {rain} |\n"
                )
            
            media_type = "text/markdown"
        
        # PDF
        else:
            buffer = io.BytesIO()
            
            document = SimpleDocTemplate(
                buffer,
                pagesize=A4
            )
            
            styles = getSampleStyleSheet()
            elements = []
            
            elements.append(
                Paragraph("Weather Report", styles["Title"])
            )
            
            elements.append(Spacer(1, 20))
            
            elements.append(
                Paragraph(
                    f"City: {record['city']}<br/>"
                    f"Country: {record['country']}<br/>"
                    f"Latitude: {record['latitude']}<br/>"
                    f"Longitude: {record['longitude']}<br/>"
                    f"Start Date: {record['start_date']}<br/>"
                    f"End Date: {record['end_date']}",
                    styles["Normal"]
                )
            )
            
            elements.append(Spacer(1, 20))
            
            table_data = [[
                "Date",
                "Weather Code",
                "Max Temp",
                "Min Temp",
                "Rainfall"
            ]]
            
            for i in range(len(dates)):
                table_data.append([
                    dates[i],
                    weather_codes[i] if i < len(weather_codes) else "",
                    max_temps[i] if i < len(max_temps) else "",
                    min_temps[i] if i < len(min_temps) else "",
                    rainfall[i] if i < len(rainfall) else ""
                ])
            
            weather_table = Table(
                table_data,
                repeatRows=1
            )
            
            weather_table.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), colors.lightblue),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.black),
                ("GRID", (0, 0), (-1, -1), 1, colors.grey),
                ("PADDING", (0, 0), (-1, -1), 6),
            ]))
            
            elements.append(weather_table)
            
            document.build(elements)
            
            content = buffer.getvalue()
            media_type = "application/pdf"
        
        filename = f"weather_record_{record_id}.{format}"
        
        return Response(
            content=content,
            media_type=media_type,
            headers={
                "Content-Disposition": f'attachment; filename="{filename}"'
            }
        )
    
    except HTTPException:
        raise
    
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to export weather record: {error}"
        )
    
    finally:
        connection.close()
