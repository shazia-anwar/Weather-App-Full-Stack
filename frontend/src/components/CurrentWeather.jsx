function getWeatherInfo(code) {
    if (code === 0) {
        return { icon: '☀️', text: 'Clear sky' }
    }
    
    if ([1, 2].includes(code)) {
        return { icon: '🌤️', text: 'Partly cloudy' }
    }
    
    if (code === 3) {
        return { icon: '☁️', text: 'Overcast' }
    }
    
    if ([45, 48].includes(code)) {
        return { icon: '🌫️', text: 'Foggy' }
    }
    
    if ([51, 53, 55, 56, 57].includes(code)) {
        return { icon: '🌦️', text: 'Drizzle' }
    }
    
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return { icon: '🌧️', text: 'Rain' }
    }
    
    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return { icon: '❄️', text: 'Snow' }
    }
    
    if ([95, 96, 99].includes(code)) {
        return { icon: '⛈️', text: 'Thunderstorm' }
    }
    
    return { icon: '🌡️', text: 'Weather information' }
}

function CurrentWeather({ selectedLocation, currentWeather }) {
    const current = currentWeather?.current
    
    const weather = current
        ? getWeatherInfo(current.weather_code)
        : null
    
    return (
        <section className="weather-section">
            <div className="current-card">
                <div className="section-heading">
                    <div>
                        <p className="eyebrow">CURRENT CONDITIONS</p>
                        
                        <h2>
                            {selectedLocation
                                ? selectedLocation.name
                                : 'Current Weather'}
                        </h2>
                        
                        <p className="muted">
                            {selectedLocation
                                ? `${selectedLocation.admin1
                                    ? selectedLocation.admin1 + ', '
                                    : ''}${selectedLocation.country || 'Your selected location'}`
                                : 'Your local weather at a glance'}
                        </p>
                    </div>
                    
                    <span className="location-pin">📍</span>
                </div>
                
                {current && weather ? (
                    <>
                        <div className="current-main">
                            <span className="weather-icon">
                                {weather.icon}
                            </span>
                            
                            <div>
                                <div className="temperature">
                                    {Math.round(current.temperature_2m)}°
                                </div>
                                <p>{weather.text}</p>
                            </div>
                        </div>
                        
                        <p className="feels-like">
                            Feels like {Math.round(current.apparent_temperature)}°
                        </p>
                        
                        <div className="weather-details">
                            <div className="detail-item">
                                <span>💧</span>
                                <p>Humidity</p>
                                <strong>
                                    {current.relative_humidity_2m}%
                                </strong>
                            </div>
                            
                            <div className="detail-item">
                                <span>💨</span>
                                <p>Wind speed</p>
                                <strong>
                                    {current.wind_speed_10m} km/h
                                </strong>
                            </div>
                            
                            <div className="detail-item">
                                <span>🌧️</span>
                                <p>Precipitation</p>
                                <strong>
                                    {current.precipitation} mm
                                </strong>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="weather-placeholder">
                        <span className="weather-icon">🌤️</span>
                        <h3>Weather starts here</h3>
                        <p>
                            Search for a city or use your current location
                            to see live weather conditions.
                        </p>
                    </div>
                )}
            
            </div>
        </section>
    )
}

export default CurrentWeather
