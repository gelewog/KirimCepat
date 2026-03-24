// Service Worker for Offline Maps - Kirim Cepat
// Caches map tiles for offline use

const TILE_CACHE_NAME = 'kirim-cepat-tiles-v1'
const ROUTE_CACHE_NAME = 'kirim-cepat-routes-v1'
const MAX_TILE_CACHE_SIZE = 200 // Maximum number of tile sets to cache

// Tile servers to cache
const TILE_SERVERS = [
  'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png'
]

// Install event - cache basic assets
self.addEventListener('install', (event) => {
  self.skipWaiting()
  console.log('[SW] Installing service worker...')
})

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => {
            return name.startsWith('kirim-cepat-') && 
                   name !== TILE_CACHE_NAME && 
                   name !== ROUTE_CACHE_NAME
          })
          .map((name) => {
            console.log('[SW] Deleting old cache:', name)
            return caches.delete(name)
          })
      )
    }).then(() => {
      console.log('[SW] Service worker activated')
      return self.clients.claim()
    })
  )
})

// Fetch event - serve from cache or network
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  
  // Handle map tile requests
  if (isTileRequest(url)) {
    event.respondWith(handleTileRequest(event.request))
    return
  }
  
  // Handle API requests - network first
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(event.request))
    return
  }
  
  // Handle other requests - network first
  event.respondWith(networkFirst(event.request))
})

// Check if request is for a map tile
function isTileRequest(url) {
  return TILE_SERVERS.some(server => {
    // Convert {s} pattern to actual subdomain
    const pattern = server.replace('{s}', 'a').replace('{z}', '\\d+').replace('{x}', '\\d+').replace('{y}', '\\d+')
    return new RegExp(pattern).test(url.href)
  })
}

// Handle tile requests - cache first
async function handleTileRequest(request) {
  const cache = await caches.open(TILE_CACHE_NAME)
  
  // Try cache first
  const cachedResponse = await cache.match(request)
  if (cachedResponse) {
    console.log('[SW] Serving tile from cache:', request.url)
    return cachedResponse
  }
  
  // If not in cache, fetch from network
  try {
    const networkResponse = await fetch(request)
    
    if (networkResponse.ok) {
      // Clone response for caching
      const responseToCache = networkResponse.clone()
      cache.put(request, responseToCache)
      console.log('[SW] Cached new tile:', request.url)
    }
    
    return networkResponse
  } catch (error) {
    console.log('[SW] Failed to fetch tile:', request.url)
    
    // Return a placeholder or offline tile
    return new Response('', {
      status: 408,
      statusText: 'Tile not available offline'
    })
  }
}

// Network first strategy
async function networkFirst(request) {
  try {
    const networkResponse = await fetch(request)
    return networkResponse
  } catch (error) {
    console.log('[SW] Network failed, trying cache:', request.url)
    const cache = await caches.open(TILE_CACHE_NAME)
    const cachedResponse = await cache.match(request)
    
    if (cachedResponse) {
      return cachedResponse
    }
    
    // Return offline page for navigation requests
    if (request.mode === 'navigate') {
      return caches.match('/offline.html')
    }
    
    throw error
  }
}

// Cache first strategy
async function cacheFirst(request) {
  const cache = await caches.open(TILE_CACHE_NAME)
  const cachedResponse = await cache.match(request)
  
  if (cachedResponse) {
    return cachedResponse
  }
  
  const networkResponse = await fetch(request)
  
  if (networkResponse.ok) {
    cache.put(request, networkResponse.clone())
  }
  
  return networkResponse
}

// Precache tiles for a specific area
async function precacheArea(bounds, zoomLevels = [10, 11, 12, 13, 14, 15]) {
  const cache = await caches.open(TILE_CACHE_NAME)
  
  // Calculate tile coordinates for the bounds
  for (const z of zoomLevels) {
    const minX = long2tile(bounds.minLng, z)
    const maxX = long2tile(bounds.maxLng, z)
    const minY = lat2tile(bounds.maxLat, z)
    const maxY = lat2tile(bounds.minLat, z)
    
    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        const tileUrls = [
          `https://a.tile.openstreetmap.org/${z}/${x}/${y}.png`,
          `https://b.tile.openstreetmap.org/${z}/${x}/${y}.png`,
          `https://c.tile.openstreetmap.org/${z}/${x}/${y}.png`
        ]
        
        for (const tileUrl of tileUrls) {
          try {
            const response = await fetch(tileUrl, { mode: 'cors' })
            if (response.ok) {
              cache.put(tileUrl, response)
            }
          } catch (e) {
            // Ignore individual tile errors
          }
        }
      }
    }
  }
  
  console.log('[SW] Precached tiles for area')
}

// Helper functions for tile calculations
function long2tile(lon, zoom) {
  return Math.floor((lon + 180) / 360 * Math.pow(2, zoom))
}

function lat2tile(lat, zoom) {
  return Math.floor(
    (1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, zoom)
  )
}

// Message handler for communication with main app
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'PRECACHE_AREA') {
    precacheArea(event.data.bounds, event.data.zoomLevels)
  }
  
  if (event.data && event.data.type === 'CLEAR_TILES') {
    caches.delete(TILE_CACHE_NAME).then(() => {
      console.log('[SW] Tile cache cleared')
    })
  }
  
  if (event.data && event.data.type === 'GET_CACHE_SIZE') {
    caches.open(TILE_CACHE_NAME).then(cache => {
      cache.keys().then(keys => {
        self.clients.matchAll().then(clients => {
          clients.forEach(client => {
            client.postMessage({
              type: 'CACHE_SIZE',
              size: keys.length
            })
          })
        })
      })
    })
  }
})

console.log('[SW] Service worker loaded')
