function SaveWeatherForm({
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    onSave,
    saving,
    selectedLocation
}) {
    const locationSelected = Boolean(selectedLocation)
    
    return (
        <section className="save-section">
            <div>
                <p className="eyebrow">SAVE WEATHER DATA</p>
                
                <h2>Save a date range</h2>
                
                <p className="muted">
                    Store weather information for this location
                    in your database.
                </p>
            </div>
            
            <div className="date-form">
                <label>
                    Start date
                    <input
                        type="date"
                        value={startDate}
                        onChange={(event) => setStartDate(event.target.value)}
                        disabled={!locationSelected || saving}
                    />
                </label>
                
                <label>
                    End date
                    <input
                        type="date"
                        value={endDate}
                        onChange={(event) => setEndDate(event.target.value)}
                        disabled={!locationSelected || saving}
                    />
                </label>
                
                <button
                    onClick={onSave}
                    disabled={!locationSelected || saving}
                >
                    {saving
                        ? 'Saving...'
                        : 'Save Weather Data'}
                </button>
                
                {!locationSelected && (
                    <p className="save-hint">
                        Search and select a city to save its weather data.
                    </p>
                )}
            </div>
        </section>
    )
}

export default SaveWeatherForm
