import { useEffect, useState } from 'react'
import './App.css'

import SearchBar from './components/SearchBar'
import LocationResults from './components/LocationResults'
import CurrentWeather from './components/CurrentWeather'
import Forecast from './components/Forecast'
import SaveWeatherForm from './components/SaveWeatherForm'
import SavedRecords from './components/SavedRecords'
import EditRecord from './components/EditRecord'

import { searchLocations, fetchWeather, saveWeatherData } from './services/weatherService'
import { getWeatherRecords, updateWeatherRecord, deleteWeatherRecord, exportWeatherRecord } from './services/recordService'

function getToday() {
  const date = new Date()
  const offset = date.getTimezoneOffset()
  
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .split('T')[0]
}

function getDateAfter(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  
  const offset = date.getTimezoneOffset()
  
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .split('T')[0]
}

function isIndianLocation(location) {
  return (
    location.country_code?.toUpperCase() === 'IN' ||
    location.country?.toLowerCase() === 'india'
  )
}

function App() {
  const [city, setCity] = useState('')
  const [locations, setLocations] = useState([])
  const [selectedLocation, setSelectedLocation] = useState(null)
  
  const [currentWeather, setCurrentWeather] = useState(null)
  const [forecast, setForecast] = useState(null)
  
  const [records, setRecords] = useState([])
  const [startDate, setStartDate] = useState(getToday())
  const [endDate, setEndDate] = useState(getDateAfter(4))
  
  const [editingRecord, setEditingRecord] = useState(null)
  
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  
  useEffect(() => {
    loadRecords()
  }, [])
  
  async function loadRecords(showMessage = false) {
    if (showMessage) {
      setRefreshing(true)
    }
    
    try {
      const data = await getWeatherRecords()
      
      setRecords(data)
      setError('')
      
      if (showMessage) {
        setMessage('Weather records refreshed successfully!')
      }
      
      return true
    } catch (err) {
      setError(err.message)
      setMessage('')
      return false
    } finally {
      if (showMessage) {
        setRefreshing(false)
      }
    }
  }
  
  async function searchCity(event) {
    event.preventDefault()
    
    if (!city.trim()) {
      setError('Please enter a city name')
      return
    }
    
    if (city.trim().toLowerCase() === 'my current location') {
      setError('')
      return
    }
    
    setError('')
    setMessage('')
    setLocations([])
    setLoading(true)
    
    try {
      const results = await searchLocations(city.trim())
      
      if (results.length === 0) {
        throw new Error('No matching city found')
      }
      
      const sortedLocations = [...results].sort((a, b) => {
        return Number(isIndianLocation(b)) - Number(isIndianLocation(a))
      })
      
      setLocations(sortedLocations)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  
  async function loadWeather(location) {
    if (
      typeof location.latitude !== 'number' ||
      typeof location.longitude !== 'number'
    ) {
      setError('Invalid location coordinates')
      return
    }
    
    setSelectedLocation(location)
    setLocations([])
    setError('')
    setMessage('')
    setCurrentWeather(null)
    setForecast(null)
    setLoading(true)
    
    try {
      const data = await fetchWeather(
        location.latitude,
        location.longitude
      )
      
      setCurrentWeather(data.current)
      setForecast(data.forecast)
    } catch (err) {
      setError(err.message)
      setCurrentWeather(null)
      setForecast(null)
    } finally {
      setLoading(false)
    }
  }
  
  function getGPSLocation() {
    setError('')
    setMessage('')
    
    if (!navigator.geolocation) {
      setError('Your browser does not support GPS location')
      return
    }
    
    setLoading(true)
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        
        const location = {
          name: 'My Current Location',
          country: '',
          latitude,
          longitude
        }
        
        setCity('My Current Location')
        await loadWeather(location)
      },
      () => {
        setLoading(false)
        setError(
          'Unable to access your location. Please allow location permission.'
        )
      }
    )
  }
  
  async function saveWeather() {
    if (!selectedLocation) {
      setError('Please select a city first')
      return
    }
    
    if (!startDate || !endDate) {
      setError('Please select both dates')
      return
    }
    
    if (startDate > endDate) {
      setError('Start date cannot be after end date')
      return
    }
    
    setSaving(true)
    setError('')
    setMessage('')
    
    try {
      await saveWeatherData({
        city: selectedLocation.name,
        country: selectedLocation.country || '',
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
        start_date: startDate,
        end_date: endDate
      })
      
      setMessage('Weather data saved successfully!')
      setCity('')
      setLocations([])
      
      await loadRecords()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }
  
  function startEditing(record) {
    setEditingRecord({
      ...record,
      start_date: String(record.start_date).slice(0, 10),
      end_date: String(record.end_date).slice(0, 10)
    })
  }
  
  async function updateRecord(event) {
    event.preventDefault()
    
    if (editingRecord.start_date > editingRecord.end_date) {
      setError('Start date cannot be after end date')
      return
    }
    
    try {
      await updateWeatherRecord(editingRecord)
      
      setEditingRecord(null)
      setMessage('Weather record updated successfully!')
      setError('')
      
      await loadRecords()
    } catch (err) {
      setError(err.message)
    }
  }
  
  async function deleteRecord(recordId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this record?'
    )
    
    if (!confirmed) return
    
    try {
      await deleteWeatherRecord(recordId)
      
      setMessage('Weather record deleted successfully!')
      setError('')
      
      await loadRecords()
    } catch (err) {
      setError(err.message)
    }
  }
  
  async function exportRecord(recordId, format) {
    try {
      const blob = await exportWeatherRecord(recordId, format)
      
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      
      link.href = url
      link.download = `weather_record_${recordId}.${format}`
      
      document.body.appendChild(link)
      link.click()
      link.remove()
      
      window.setTimeout(() => {
        window.URL.revokeObjectURL(url)
      }, 1000)
    } catch (err) {
      setError(err.message)
    }
  }
  
  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <span className="brand-icon">🌤️</span>
          <span>WeatherApp</span>
        </div>
        
        <span className="header-label">
          Your daily weather companion
        </span>
      </header>
      
      <main className="container">
        <section className="welcome">
          <p className="eyebrow">WEATHER DASHBOARD</p>
          <h1>Weather Forecast</h1>
          <p>
            Check current conditions and plan ahead with a 5-day forecast.
          </p>
        </section>
        
        <SearchBar
          city={city}
          setCity={setCity}
          onSearch={searchCity}
          onGPS={getGPSLocation}
          loading={loading}
        />
        
        {error && <div className="alert error">{error}</div>}
        {message && <div className="alert success">{message}</div>}
        
        <LocationResults
          locations={locations}
          onSelect={loadWeather}
        />
        
        {loading && (
          <div className="loading">
            Loading weather information...
          </div>
        )}
        
        <div className="weather-save-grid">
          <CurrentWeather
            selectedLocation={selectedLocation}
            currentWeather={currentWeather}
          />
        
          <SaveWeatherForm
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            onSave={saveWeather}
            saving={saving}
            selectedLocation={selectedLocation}
          />
        </div>
        
        <Forecast forecast={forecast} />
        
        <SavedRecords
          records={records}
          refreshing={refreshing}
          onRefresh={() => loadRecords(true)}
          onEdit={startEditing}
          onDelete={deleteRecord}
          onExport={exportRecord}
        />
        
        <EditRecord
          editingRecord={editingRecord}
          setEditingRecord={setEditingRecord}
          onUpdate={updateRecord}
        />
      </main>
      
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-left">
            <h2>🌤️ WeatherApp</h2>
            <p>Weather information powered by Open-Meteo</p>
            <p className="footer-credit">Developed by Shazia Anwar with <span>&hearts;</span></p>
          </div>
          
          <div className="footer-right">
            <h3>About PM Accelerator</h3>
            <p>
              Product Manager Accelerator helps aspiring and current
              Product Managers grow their careers through professional
              training, mentorship, and career development programs.
            </p>
            <a href="https://www.pmaccelerator.io/" target="_blank" rel="noreferrer">
              Visit PM Accelerator →
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
