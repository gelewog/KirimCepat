// app/api/deliveries/route/route.ts
// API untuk mendapatkan rute dari OpenRouteService yang mengikuti jalan sebenarnya

import { NextRequest, NextResponse } from 'next/server'

// OpenRouteService API Key (JWT token dari user)
const OPENROUTESERVICE_API_KEY = 'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjE5ZWM3NTUyOTE4OTRjYTQ4OGYwOThlMDM5OTVkNGM1IiwiaCI6Im11cm11cjY0In0='

/**
 * KESALAHAN UMUM SAAT MENAMPILKAN RUTE OSM:
 * 
 * 1. GARIS LURUS (Straight Polyline):
 *    - Banyak developer membuat polyline langsung dari titik A ke B
 *    - Menggunakan rumus Haversine atau jarak Euclidean
 *    - Hasil: garis melintasi bangunan, sungai, laut
 *    
 *    Solusi: Gunakan routing engine yang menghitung path berdasarkan jalan
 * 
 * 2. FORMAT KOORDINAT TERBALIK:
 *    - Leaflet/MapLibre gunakan format [lat, lng]
 *    - GeoJSON gunakan [lng, lat]
 *    
 *    Solusi: Pastikan konsistensi format di setiap layer
 */

// Decode GeoJSON LineString to [lat, lng] array (untuk Leaflet)
function decodeGeoJSON(geometry: any): [number, number][] {
  if (geometry.type === 'LineString') {
    // GeoJSON uses [lng, lat], convert to [lat, lng] for Leaflet
    return geometry.coordinates.map((coord: [number, number]) => [coord[1], coord[0]])
  }
  return []
}

// Route profile types
type RouteProfile = 'driving-car' | 'cycling-regular' | 'foot-walking'

interface RouteInstruction {
  type: number
  instruction: string
  distance: number
  duration: number
  name: string
  way_points: number[]
}

interface RouteSegment {
  steps: RouteInstruction[]
  distance: number
  duration: number
}

interface RouteResult {
  geometry: [number, number][]
  distance: number
  duration: number
  profile: RouteProfile
  name: string
  description: string
  segments?: RouteSegment[]
  instructions?: RouteInstruction[]
}

// Fetch route from OpenRouteService
async function fetchOpenRouteService(
  startLng: number, 
  startLat: number, 
  endLng: number, 
  endLat: number,
  profile: RouteProfile = 'driving-car',
  retries: number = 3
): Promise<RouteResult | null> {
  
  const url = `https://api.openrouteservice.org/v2/directions/${profile}?api_key=${OPENROUTESERVICE_API_KEY}&start=${startLng},${startLat}&end=${endLng},${endLat}`
  
  console.log(`Fetching OpenRouteService route for profile: ${profile}...`)

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json, application/geo+json'
        }
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error(`OpenRouteService API error: ${response.status}`, errorText)
        if (attempt < retries) {
          await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)))
          continue
        }
        throw new Error(`OpenRouteService API error: ${response.status}`)
      }

      const data = await response.json()

      if (data.error) {
        console.error('OpenRouteService error:', data.error)
        if (attempt < retries) {
          await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)))
          continue
        }
        throw new Error(data.error.message || 'Failed to get route')
      }

      const route = data.features[0]
      if (!route) {
        throw new Error('No route found')
      }

      // Extract geometry from GeoJSON
      const geometry = decodeGeoJSON(route.geometry)
      const props = route.properties

      // Generate route name and description based on profile
      let name = 'Rute Kendaraan'
      let description = 'lewat jalan utama'
      
      if (profile === 'driving-car') {
        name = 'Rute Mobil'
        description = 'lewat jalan raya dan tol'
      } else if (profile === 'cycling-regular') {
        name = 'Rute Sepeda'
        description = 'lewat jalur sepeda dan jalan lokal'
      } else if (profile === 'foot-walking') {
        name = 'Rute Jalan Kaki'
        description = 'lewat trotoar dan jalur pejalan kaki'
      }

      // Extract segments and instructions
      const segments: RouteSegment[] = props.segments || []
      const instructions: RouteInstruction[] = []
      
      segments.forEach(segment => {
        if (segment.steps) {
          segment.steps.forEach(step => {
            instructions.push(step)
          })
        }
      })

      return {
        geometry,
        distance: props.summary.distance, // dalam meter
        duration: props.summary.duration,  // dalam detik
        profile,
        name,
        description,
        segments,
        instructions
      }

    } catch (error) {
      console.error(`OpenRouteService attempt ${attempt + 1} failed:`, error)
      if (attempt < retries) {
        await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)))
      }
    }
  }

  return null
}

// Generate straight line fallback (hanya untuk emergency)
function generateStraightLine(
  startLat: number, 
  startLng: number, 
  endLat: number, 
  endLng: number
): [number, number][] {
  const points: [number, number][] = [[startLat, startLng]]
  
  const distance = Math.sqrt(
    Math.pow(endLat - startLat, 2) + Math.pow(endLng - startLng, 2)
  )
  
  if (distance > 1) {
    const steps = Math.min(Math.ceil(distance * 10), 20)
    for (let i = 1; i < steps; i++) {
      const ratio = i / steps
      points.push([
        startLat + (endLat - startLat) * ratio,
        startLng + (endLng - startLng) * ratio
      ])
    }
  }
  
  points.push([endLat, endLng])
  return points
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  
  // Koordinat titik awal dan akhir
  const startLng = searchParams.get('start_lng')
  const startLat = searchParams.get('start_lat')
  const endLng = searchParams.get('end_lng')
  const endLat = searchParams.get('end_lat')
  const mode = searchParams.get('mode') || 'single' // 'single' or 'alternatives'
  const profileParam = searchParams.get('profile') as RouteProfile || 'driving-car'

  if (!startLng || !startLat || !endLng || !endLat) {
    return NextResponse.json(
      { error: 'Parameter koordinat tidak lengkap' },
      { status: 400 }
    )
  }

  try {
    const sLng = parseFloat(startLng)
    const sLat = parseFloat(startLat)
    const eLng = parseFloat(endLng)
    const eLat = parseFloat(endLat)

    // Validate coordinates
    if (isNaN(sLng) || isNaN(sLat) || isNaN(eLng) || isNaN(eLat)) {
      return NextResponse.json(
        { error: 'Koordinat tidak valid' },
        { status: 400 }
      )
    }

    // Validate coordinate ranges
    if (sLat < -90 || sLat > 90 || sLng < -180 || sLng > 180 ||
        eLat < -90 || eLat > 90 || eLng < -180 || eLng > 180) {
      return NextResponse.json(
        { error: 'Rentang koordinat tidak valid' },
        { status: 400 }
      )
    }

    if (mode === 'alternatives') {
      // Fetch multiple routes with different profiles
      const profiles: RouteProfile[] = ['driving-car', 'cycling-regular', 'foot-walking']
      const routePromises = profiles.map(async (profile) => {
        try {
          const result = await fetchOpenRouteService(sLng, sLat, eLng, eLat, profile)
          return result
        } catch (error) {
          console.error(`Failed to fetch ${profile} route:`, error)
          return null
        }
      })

      const routes = await Promise.all(routePromises)
      const validRoutes = routes.filter((r): r is RouteResult => r !== null)

      // Sort by duration (fastest first)
      validRoutes.sort((a, b) => a.duration - b.duration)

      // Add tags based on position
      if (validRoutes.length > 0) {
        validRoutes[0].name = 'Rute Tercepat'
      }
      if (validRoutes.length > 1 && validRoutes[1].profile === 'cycling-regular') {
        validRoutes[1].name = 'Rute Motor'
      }

        return NextResponse.json({
        success: true,
        routes: validRoutes.map((r, index) => ({
          id: `route-${index + 1}`,
          type: r.profile === 'driving-car' ? 'car' : r.profile === 'cycling-regular' ? 'motorcycle' : 'walking',
          profile: r.profile,
          duration: Math.round(r.duration / 60), // convert to minutes
          distance: parseFloat((r.distance / 1000).toFixed(1)), // convert to km
          description: r.description,
          name: r.name,
          geometry: r.geometry,
          instructions: r.instructions || [],
          isRecommended: index === 0,
          tags: index === 0 ? ['Rute tercepat', 'lalu lintas normal'] : 
                r.profile === 'cycling-regular' ? ['Rute alternatif'] : []
        }))
      })
    } else {
      // Single route mode (default)
      const routeResult = await fetchOpenRouteService(sLng, sLat, eLng, eLat, profileParam)

      let geometry: [number, number][]
      let distance: number
      let duration: number
      let isFallback = false
      let engineUsed = 'openrouteservice'

      if (routeResult) {
        geometry = routeResult.geometry
        distance = routeResult.distance
        duration = routeResult.duration
      } else {
        // Final fallback - use straight line
        console.warn('OpenRouteService failed, using straight line fallback')
        geometry = generateStraightLine(sLat, sLng, eLat, eLng)
        
        // Calculate approximate distance using Haversine formula
        const R = 6371e3 // Earth's radius in meters
        const φ1 = sLat * Math.PI / 180
        const φ2 = eLat * Math.PI / 180
        const Δφ = (eLat - sLat) * Math.PI / 180
        const Δλ = (eLng - sLng) * Math.PI / 180
        
        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ/2) * Math.sin(Δλ/2)
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
        
        distance = R * c
        duration = (distance / 1000) / 40 * 3600 // assuming 40 km/h
        isFallback = true
        engineUsed = 'straight-line'
      }

      return NextResponse.json({
        success: true,
        route: {
          geometry,
          distance,
          duration,
          isFallback,
          engine: engineUsed
        }
      })
    }

  } catch (error) {
    console.error('Error fetching route:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil rute' },
      { status: 500 }
    )
  }
}
