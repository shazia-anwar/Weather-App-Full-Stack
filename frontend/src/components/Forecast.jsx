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

function Forecast({ forecast }) {
    const daily = forecast?.daily
    
    if (!daily) {
        return null
    }
    
    return (
        <section className="forecast-section">
            <div className="section-heading">
                <div>
                    <p className="eyebrow">PLAN YOUR WEEK</p>
                    <h2>5-Day Forecast</h2>
                </div>
            </div>
            
            <div className="forecast-grid">
                {daily.time.map((day, index) => {
                    const weather = getWeatherInfo(daily.weather_code[index])
                    
                    return (
                        <div className="forecast-card" key={day}>
                            <p className="forecast-day">
                                {new Date(`${day}T00:00:00`).toLocaleDateString(
                                    'en',
                                    { weekday: 'short' }
                                )}
                            </p>
                            
                            <span className="forecast-icon">{weather.icon}</span>
                            
                            <p className="forecast-description">{weather.text}</p>
                            
                            <div className="forecast-temperatures">
                                <strong>
                                    {Math.round(daily.temperature_2m_max[index])}°
                                </strong>
                                
                                <span>
                                    {Math.round(daily.temperature_2m_min[index])}°
                                </span>
                            </div>
                            
                            <p className="rain-chance">
                                💧 {daily.precipitation_probability_max?.[index] ?? '—'}%
                            </p>
                        </div>
                    )
                })}
            </div>
        </section>
    )
}

export default Forecast
