function SavedRecords({
    records,
    refreshing,
    onRefresh,
    onEdit,
    onDelete,
    onExport
}) {
    return (
        <section className="records-section">
            <div className="section-heading">
                <div>
                    <p className="eyebrow">YOUR SAVED DATA</p>
                    <h2>Saved Weather Records</h2>
                </div>
                
                <button className="refresh-button" onClick={onRefresh} disabled={refreshing}>
                    {refreshing ? 'Refreshing...' : '↻ Refresh'}
                </button>
            </div>
            
            {records.length === 0 ? (
                <p className="empty-state">No saved weather records yet.</p>
            ) : (
                <div className="records-list">
                    {records.map((record) => (
                        <div className="record-card" key={record.id}>
                            <div className="record-info">
                                <h3>{record.city}, {record.country}</h3>
                                <p>
                                    {String(record.start_date).slice(0, 10)} to{' '}
                                    {String(record.end_date).slice(0, 10)}
                                </p>
                                
                                <small>Record ID: {record.id}</small>
                            </div>
                            
                            <div className="record-actions">
                                <button onClick={() => onEdit(record)}>Edit</button>
                                <button className="delete-button" onClick={() => onDelete(record.id)}>Delete</button>
                                
                                <select defaultValue="" onChange={(event) => {
                                    const format = event.target.value
                                    
                                    if (format) {
                                        onExport(record.id, format)
                                        event.target.value = ''
                                    }
                                }}
                                
                                aria-label={`Export record ${record.id}`}
                                >
                                
                                    <option value="" disabled>Export</option>
                                    <option value="json">JSON</option>
                                    <option value="xml">XML</option>
                                    <option value="csv">CSV</option>
                                    <option value="pdf">PDF</option>
                                    <option value="markdown">Markdown</option>
                                </select>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    )
}

export default SavedRecords
