function LocationResults({ locations, onSelect }) {
    if (locations.length === 0) return null
        return (
            <section className="location-results">
                <h2>Select a location</h2>
                
                <div className="location-list">
                    {locations.map((location, index) => (
                        <button
                            className="location-option"
                            key={`${location.latitude}-${location.longitude}-${index}`}
                            onClick={() => onSelect(location)}
                        >
                        
                        <strong>{location.name}</strong>
                        
                        <span>
                            {[location.admin1, location.country]
                                .filter(Boolean)
                            .join(', ')}
                        </span>
                        
                        </button>
                    ))}
                </div>
            </section>
        )
}

export default LocationResults
