const API_URL = 'http://127.0.0.1:8000'

export async function getWeatherRecords() {
    const response = await fetch(`${API_URL}/weather/records`)
    
    if (!response.ok) {
        throw new Error('Unable to load saved weather records')
    }
    
    return response.json()
}

export async function updateWeatherRecord(record) {
    const response = await fetch(
        `${API_URL}/weather/records/${record.id}`,
    {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            city: record.city,
            country: record.country,
            latitude: record.latitude,
            longitude: record.longitude,
            start_date: record.start_date,
            end_date: record.end_date,
            weather_data: record.weather_data
        })
    })
    
    const data = await response.json()
    
    if (!response.ok) {
        throw new Error(data.detail || 'Unable to update record')
    }
    
    return data
}

export async function deleteWeatherRecord(recordId) {
    const response = await fetch(
        `${API_URL}/weather/records/${recordId}`,
        { method: 'DELETE' }
    )
    
    const data = await response.json()
    
    if (!response.ok) {
        throw new Error(data.detail || 'Unable to delete record')
    }
    
    return data
}

export async function exportWeatherRecord(recordId, format) {
    const response = await fetch(
        `${API_URL}/weather/records/${recordId}/export?format=${format}`
    )
    
    if (!response.ok) {
        const data = await response.json()
        throw new Error(data.detail || 'Unable to export record')
    }
    
    return response.blob()
}
