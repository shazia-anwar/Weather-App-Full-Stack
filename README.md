# Weather App

A full-stack Weather Application built using **React, FastAPI, and MySQL**. It allows users to search for cities, view current weather conditions and a 5-day forecast, save historical weather data, manage saved records, and export weather reports in multiple formats.

## Features

- **City Search:** Search for cities and view matching locations.
- **Current Weather:** View current temperature, feels-like temperature, humidity, wind speed, and precipitation.
- **5-Day Forecast:** View upcoming daily weather forecasts.
- **GPS Location:** Get weather information using your current location.
- **Save Weather Data:** Select a date range and save weather information to the MySQL database.
- **Record Management:** View, edit, and delete saved weather records.
- **Data Export:** Download saved weather records in JSON, XML, CSV, PDF, and Markdown formats.

## Technologies Used

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Python
- FastAPI
- Uvicorn
- Requests
- ReportLab

### Database
- MySQL

### Weather Data
- Open-Meteo API

## Project Structure

```text

Weather App/
│
├── backend/
│   ├── app/
│   │   ├── __pycache__/
│   │   ├── services/
│   │   │   ├── __pycache__/
│   │   │   └── weather_service.py
│   │   ├── database.py
│   │   └── main.py
│   ├── test_db.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   │
│   ├── src/
│   │   ├── assets/
│   │   │   ├── hero.png
│   │   │   ├── react.svg
│   │   │   └── vite.svg
│   │   │
│   │   ├── components/
│   │   │   ├── CurrentWeather.jsx
│   │   │   ├── EditRecord.jsx
│   │   │   ├── Forecast.jsx
│   │   │   ├── LocationResults.jsx
│   │   │   ├── SavedRecords.jsx
│   │   │   ├── SaveWeatherForm.jsx
│   │   │   └── SearchBar.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── recordService.js
│   │   │   └── weatherService.js
│   │   │
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── eslint.config.js
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md

```

## Prerequisites

Make sure the following are installed:

- Python
- Node.js and npm
- MySQL

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd "Weather App"
```

### 2. Backend Setup

Create and activate a virtual environment:

```bash
python -m venv .venv
```

Windows:

```bash
.venv\Scripts\activate
```

Install backend dependencies:

```bash
cd backend
pip install -r requirements.txt
```

### 3. Database Setup

- Start your MySQL server.
- Create a MySQL database named `weather_app`.
- Configure the database connection in the backend according to your local MySQL credentials.

### 4. Start the Backend

From the `backend` directory, run:

```bash
python -m uvicorn app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check API status |
| GET | `/weather/location` | Search for cities |
| GET | `/weather/current` | Get current weather |
| GET | `/weather/forecast` | Get 5-day forecast |
| POST | `/weather/save` | Fetch and save weather data |
| POST | `/weather/records` | Create a weather record |
| GET | `/weather/records` | Get all saved records |
| GET | `/weather/records/{record_id}` | Get a specific record |
| PUT | `/weather/records/{record_id}` | Update a record |
| DELETE | `/weather/records/{record_id}` | Delete a record |
| GET | `/weather/records/{record_id}/export` | Export a record |

## Export Formats

Saved weather records can be exported in:

- JSON
- XML
- CSV
- PDF
- Markdown

## Weather Data Source

Weather information is provided by [Open-Meteo](https://open-meteo.com/).

## License

This project was developed as part of an assessment.