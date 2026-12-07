function SearchBar({
    city,
    setCity,
    onSearch,
    onGPS,
    loading
}) {
    return (
        <section className="search-section">
        <form className="search-form" onSubmit={onSearch}>
            <input
                type="text"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder="Search city, e.g. Hyderabad"
                aria-label="Search city"
            />
            
            <button type="submit" disabled={loading}>
                Search
            </button>
        </form>
        
        <button
            className="gps-button"
            onClick={onGPS}
            disabled={loading}
        >
            📍 Use my current location
        </button>
    </section>
    )
}

export default SearchBar
