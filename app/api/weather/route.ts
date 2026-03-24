import { NextRequest, NextResponse } from 'next/server'

// OpenWeatherMap API Key
const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY || 'demo'

interface WeatherData {
  temperature: number
  condition: string
  description: string
  windSpeed: number
  humidity: number
  pressure: number
  icon: string
  feelsLike: number
}

// Weather condition mapping to Indonesian
const conditionMap: Record<string, string> = {
  'Clear': 'Cerah',
  'Clouds': 'Berawan',
  'Rain': 'Hujan',
  'Drizzle': 'Hujan Ringan',
  'Thunderstorm': 'Badai Petir',
  'Snow': 'Salju',
  'Mist': 'Berkabut',
  'Fog': 'Kabut',
  'Haze': 'Berasap',
  'Dust': 'Debu',
  'Sand': 'Pasir',
  'Tornado': 'Puting Beliung',
}

// Icon mapping
const iconMap: Record<string, string> = {
  '01d': '☀️',
  '01n': '🌙',
  '02d': '⛅',
  '02n': '☁️',
  '03d': '☁️',
  '03n': '☁️',
  '04d': '☁️',
  '04n': '☁️',
  '09d': '🌧️',
  '09n': '🌧️',
  '10d': '🌦️',
  '10n': '🌧️',
  '11d': '⛈️',
  '11n': '⛈️',
  '13d': '❄️',
  '13n': '❄️',
  '50d': '🌫️',
  '50n': '🌫️',
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const lat = searchParams.get('lat')
  const lng = searchParams.get('lng')

  if (!lat || !lng) {
    return NextResponse.json(
      { error: 'Parameter lat dan lng diperlukan' },
      { status: 400 }
    )
  }

  const latitude = parseFloat(lat)
  const longitude = parseFloat(lng)

  if (isNaN(latitude) || isNaN(longitude)) {
    return NextResponse.json(
      { error: 'Koordinat tidak valid' },
      { status: 400 }
    )
  }

  try {
    // Use OpenWeatherMap API
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${OPENWEATHER_API_KEY}&units=metric`
    
    const response = await fetch(url)
    
    if (!response.ok) {
      // Fallback to mock data if API fails or using demo key
      if (OPENWEATHER_API_KEY === 'demo' || response.status === 401) {
        return NextResponse.json({
          success: true,
          weather: getMockWeatherData(),
          source: 'mock'
        })
      }
      
      throw new Error(`Weather API error: ${response.status}`)
    }

    const data = await response.json()

    const weatherData: WeatherData = {
      temperature: Math.round(data.main.temp),
      condition: conditionMap[data.weather[0].main] || data.weather[0].main,
      description: data.weather[0].description,
      windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      icon: iconMap[data.weather[0].icon] || '🌡️',
      feelsLike: Math.round(data.main.feels_like)
    }

    return NextResponse.json({
      success: true,
      weather: weatherData,
      source: 'openweathermap'
    })

  } catch (error) {
    console.error('Weather API error:', error)
    
    // Return mock data on error
    return NextResponse.json({
      success: true,
      weather: getMockWeatherData(),
      source: 'mock_fallback'
    })
  }
}

function getMockWeatherData(): WeatherData {
  const conditions = [
    { condition: 'Cerah', icon: '☀️', desc: 'clear sky' },
    { condition: 'Berawan', icon: '⛅', desc: 'few clouds' },
    { condition: 'Hujan Ringan', icon: '🌧️', desc: 'light rain' },
  ]
  
  const randomCondition = conditions[Math.floor(Math.random() * conditions.length)]
  
  return {
    temperature: 26 + Math.floor(Math.random() * 8),
    condition: randomCondition.condition,
    description: randomCondition.desc,
    windSpeed: 5 + Math.floor(Math.random() * 15),
    humidity: 60 + Math.floor(Math.random() * 30),
    pressure: 1010 + Math.floor(Math.random() * 20),
    icon: randomCondition.icon,
    feelsLike: 28 + Math.floor(Math.random() * 5)
  }
}
