function EditRecord({ editingRecord, setEditingRecord, onUpdate }) {
    if (!editingRecord) return null
    
    function updateField(field, value) {
        setEditingRecord({
            ...editingRecord,
            [field]: value
        })
    }
    
    return (
        <div className="edit-panel">
            <h2>Update Weather Record #{editingRecord.id}</h2>
            
            <form onSubmit={onUpdate}>
                <label>
                    City
                    <input
                        value={editingRecord.city}
                        onChange={(event) => updateField('city', event.target.value)}
                        required
                    />
                </label>
                
                <label>
                    Country
                    <input
                        value={editingRecord.country || ''}
                        onChange={(event) => updateField('country', event.target.value)}
                    />
                </label>
                
                <label>
                    Start date
                    <input
                        type="date"
                        value={editingRecord.start_date}
                        onChange={(event) => updateField('start_date', event.target.value)}
                        required
                    />
                </label>
                
                <label>
                    End date
                    <input
                        type="date"
                        value={editingRecord.end_date}
                        onChange={(event) => updateField('end_date', event.target.value)}
                        required
                    />
                </label>
                
                <div className="edit-actions">
                    <button type="submit">Update Record</button>
                    <button type="button" className="cancel-button" onClick={() => setEditingRecord(null)}>Cancel</button>
                </div>
            </form>
        </div>
    )
}

export default EditRecord
