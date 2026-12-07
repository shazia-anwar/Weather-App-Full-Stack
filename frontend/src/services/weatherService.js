const API_URL = 'http://127.0.0.1:8000'

export async function searchLocations(city) {
    const response = await fetch(
        `${API_URL}/weather/location?city=${encodeURIComponent(city)}`
    )
    
    const data = await response.json()
    
    if (!response.ok) {
        throw new Error(data.detail || 'City not found')
    }
    
    return data.locations || []
}

export async function fetchWeather(latitude, longitude) {
    const query = `latitude=${latitude}&longitude=${longitude}`
    
    const [currentResponse, forecastResponse] = await Promise.all([
        fetch(`${API_URL}/weather/current?${query}`),
        fetch(`${API_URL}/weather/forecast?${query}`)
    ])
    
    const currentData = await currentResponse.json()
    const forecastData = await forecastResponse.json()
    
    if (!currentResponse.ok) {
        throw new Error(currentData.detail || 'Unable to fetch current weather')
    }
    
    if (!forecastResponse.ok) {
        throw new Error(forecastData.detail || 'Unable to fetch forecast')
    }
    
    return {
        current: currentData,
        forecast: forecastData
    }
}

export async function saveWeatherData(payload) {
    const response = await fetch(`${API_URL}/weather/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    
    const data = await response.json()
    
    if (!response.ok) {
        throw new Error(data.detail || 'Unable to save weather data')
    }
    
    return data
}
