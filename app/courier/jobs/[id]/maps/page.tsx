'use client'

import { useEffect, useState, useRef, useMemo } from 'react'
import { useParams, useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import { MapPin, Loader2, AlertCircle, Menu, X, Navigation } from 'lucide-react'

// Hooks
import { useCourierMaps } from '@/hooks/useCourierMaps'
import { useLocationTracking } from '@/hooks/useLocationTracking'
import { useRerouting } from '@/hooks/useRerouting'

// Components
import { StatusBar } from '@/components/courier/maps/StatusBar'
import { MapControls } from '@/components/courier/maps/MapControls'
import { RouteSelector } from '@/components/courier/maps/RouteSelector'
import { RouteDetailModal } from '@/components/courier/maps/RouteDetailModal'
import { BottomCard } from '@/components/courier/maps/BottomCard'
import { Sidebar } from '@/components/courier/maps/Sidebar'

import { TurnByTurnOverlay, TurnByTurnCompact } from '@/components/courier/maps/TurnByTurnOverlay'
import { ReRouteNotification } from '@/components/courier/maps/ReRouteNotification'
import IncidentReportModal from '@/components/courier/IncidentReportModal'
import PhotoCaptureModal from '@/components/courier/PhotoCaptureModal'

// Types
import type { CourierMapRef } from '@/components/courier/CourierMap'
import type { RouteInstruction, MapData } from '@/hooks/types/courier-maps'
import { MockLocationDemo, useMockLocation, useMockLocationFromURL } from '@/utils/test'

// Dynamic import for map component (client-side only)
const CourierMap = dynamic(
  () => import('@/components/courier/CourierMap').then(mod => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative w-24 h-24 mx-auto">
            <motion.div 
              className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 opacity-20"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <MapPin className="w-10 h-10 text-blue-500 animate-pulse" />
            </div>
          </div>
          <p className="text-slate-700 dark:text-slate-300 text-sm font-medium">Memuat Peta...</p>
        </div>
      </div>
    )
  }
)

export default function CourierMapsPage() {
  const params = useParams()
  const router = useRouter()
  const jobId = params.id as string

  // Refs
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const courierMapRef = useRef<CourierMapRef>(null)

  // UI State
  const [mapKey, setMapKey] = useState(0)
  const [mapLayer, setMapLayer] = useState<'default' | 'satellite' | 'terrain'>('default')
  const [showTraffic, setShowTraffic] = useState(false)
  const [showMapControls, setShowMapControls] = useState(false)
  const [showWaypoints, setShowWaypoints] = useState(true)
  const [showSidebar, setShowSidebar] = useState(false)
  const [showBottomCard, setShowBottomCard] = useState(true)
  const [showRouteSelector, setShowRouteSelector] = useState(false)
  const [showRouteDetail, setShowRouteDetail] = useState(false)
  const [showMoreMenu, setShowMoreMenu] = useState(false)
  const [showIncidentModal, setShowIncidentModal] = useState(false)
  const [showPhotoModal, setShowPhotoModal] = useState(false)
  const [activeTab, setActiveTab] = useState<'info' | 'route' | 'actions'>('info')
  
  // Upload dialog state
  const [showUploadDialog, setShowUploadDialog] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'success' | 'error' | null>(null)
  const [uploadMessage, setUploadMessage] = useState('')
  const [followMode, setFollowMode] = useState(false)
  const [rotateMap, setRotateMap] = useState(false)
  const [showTurnByTurn, setShowTurnByTurn] = useState(true)

  // Custom hooks
  const {
    job,
    loading,
    error,
    routeInfo,
    routeOptions,
    selectedRouteId,
    selectedRoute,
    selectedRouteGeometry,
    loadingRoutes,
    selectedRouteForDetail,
    highlightedInstruction,
    remainingDistance,
    remainingTime,
    dynamicETA,
    distanceToNextTurn,
    nextInstruction,
    progress,
    weather,
    traffic,
    setJob,
    setRouteInfo,
    setRemainingDistance,
    setRemainingTime,
    fetchJobDetails,
    fetchRouteAlternatives,
    handleRouteSelect,
    handleInstructionClick,
    fetchWeather,
    checkTraffic,
    updateProgress,
    openRouteDetail,
    closeRouteDetail,
    clearHighlightedInstruction,
    calculateDistanceToNext
  } = useCourierMaps(jobId)

  // Location tracking hook - must be called before useRerouting
  const {
    currentLocation,
    isOnline,
    batteryLevel,
    lastUpdate
  } = useLocationTracking({
    jobId,
    enabled: !!job && ['DALAM_PERJALANAN', 'SEDANG_DIKIRIM', 'MENUJU_TUJUAN'].includes(job.status),
    onLocationUpdate: (location) => {
      if (job?.distance) {
        const progress = Math.random() * 0.1
        setRemainingDistance(prev => Math.max(0, prev - progress))
        setRemainingTime(prev => Math.max(0, prev - progress * 3))
        fetchWeather(location.lat, location.lng)
        checkTraffic(location.lat, location.lng)
        
        // Calculate distance to next turn
        calculateDistanceToNext(location)
      }
    }
  })

  // Mock location for testing (after real location to avoid reference errors)
  const { isEnabled: isMockEnabled } = useMockLocationFromURL()
  
  // Create a stable default route from job coordinates
  const defaultMockRoute: [number, number][] = useMemo(() => {
    // Use job data if available
    if (job?.senderLatitude && job?.senderLongitude && job?.receiverLatitude && job?.receiverLongitude) {
      return [
        [job.senderLatitude, job.senderLongitude],
        [job.receiverLatitude, job.receiverLongitude]
      ]
    }
    // Fallback to Jakarta coordinates
    return [[-6.2088, 106.8456], [-6.2290, 106.8670]]
  }, [job])
  
  // Use selected route if available, otherwise use default
  const mockRoute = selectedRouteGeometry && selectedRouteGeometry.length > 0 
    ? selectedRouteGeometry 
    : defaultMockRoute
  
  const mockLocation = useMockLocation({
    route: mockRoute,
    speed: 40,
    updateInterval: 1000,
    addDeviation: true,
    deviationRange: 15
  })
  
  // Use mock location if enabled, otherwise use real location tracking
  const effectiveLocation = isMockEnabled ? mockLocation.currentLocation : currentLocation

  // Re-routing hook - depends on currentLocation
  const {
    isOffRoute,
    distanceFromRoute,
    isRecalculating,
    recalculateRoute,
    acknowledgeOffRoute
  } = useRerouting({
    jobId,
    enabled: !!job && ['DALAM_PERJALANAN', 'SEDANG_DIKIRIM', 'MENUJU_TUJUAN'].includes(job.status),
    routeGeometry: selectedRouteGeometry || undefined,
    currentLocation: effectiveLocation,
    onRerouteNeeded: async () => {
      const newRoute = await recalculateRoute()
      if (newRoute) {
        await fetchRouteAlternatives(job!)
      }
    },
    onOffRouteDetected: (distance) => {
      console.log(`Off-route detected: ${distance}m from route`)
    }
  })

  // Effects
  useEffect(() => {
    const loadData = async () => {
      const jobData = await fetchJobDetails()
      if (jobData) {
        await fetchRouteAlternatives(jobData)
      }
    }
    loadData()
  }, [jobId])

  useEffect(() => {
    updateProgress(job?.distance, remainingDistance)
  }, [remainingDistance, job?.distance])

  // Computed values
  const mapData: MapData | null = useMemo(() => {
    if (!job) return null

    const defaultLat = -6.2088
    const defaultLng = 106.8456

    return {
      currentLocation: effectiveLocation || {
        lat: job.receiverLatitude || defaultLat,
        lng: job.receiverLongitude || defaultLng,
        address: job.destinationAddress,
        lastUpdate: lastUpdate ? lastUpdate.toISOString() : new Date().toISOString()
      },
      senderLocation: {
        lat: job.senderLatitude || defaultLat,
        lng: job.senderLongitude || defaultLng,
        address: job.senderAddress
      },
      receiverLocation: {
        lat: job.receiverLatitude || defaultLat,
        lng: job.receiverLongitude || defaultLng,
        address: job.destinationAddress
      },
      route: {
        start: job.senderAddress || 'Lokasi Pickup',
        end: job.destinationAddress,
        distance: remainingDistance || job.distance || 0,
        estimatedTime: remainingTime || job.estimatedTime || 0
      }
    }
  }, [job, effectiveLocation, remainingDistance, remainingTime])

  const eta = useMemo(() => {
    if (remainingTime > 0) {
      const etaDate = new Date(Date.now() + remainingTime * 60000)
      return etaDate.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    }
    return ''
  }, [remainingTime])

  // Event handlers
  const refreshMap = () => setMapKey(prev => prev + 1)

  const openGoogleMaps = () => {
    if (job?.receiverLatitude && job?.receiverLongitude) {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${job.receiverLatitude},${job.receiverLongitude}&travelmode=driving`, '_blank')
    }
  }

  const openWaze = () => {
    if (job?.receiverLatitude && job?.receiverLongitude) {
      window.open(`https://waze.com/ul?ll=${job.receiverLatitude},${job.receiverLongitude}&navigate=yes`, '_blank')
    }
  }

  const callReceiver = () => {
    if (job?.receiverPhone) {
      window.open(`tel:${job.receiverPhone}`)
    }
  }

  const shareLocation = async () => {
    if (navigator.share && job) {
      try {
        await navigator.share({
          title: `Pengiriman ${job.trackingCode}`,
          text: `Saat ini saya menuju ${job.receiverName}. ETA: ${eta}`,
          url: window.location.href
        })
      } catch (e) {}
    }
  }

  const handlePhotoCapture = async (photo: string) => {
    setShowUploadDialog(true)
    setUploadStatus(null)
    setUploadMessage('Mengupload foto...')
    
    try {
      const response = await fetch(`/api/courier/jobs/${jobId}/proof`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          photos: [photo],
          type: 'DELIVERY_PROGRESS'
        })
      })
      
      if (response.ok) {
        setUploadStatus('success')
        setUploadMessage('Foto berhasil disimpan')
      } else {
        const data = await response.json()
        setUploadStatus('error')
        setUploadMessage(data.error || 'Gagal menyimpan foto')
      }
    } catch (error) {
      console.error('Photo upload error:', error)
      setUploadStatus('error')
      setUploadMessage('Terjadi kesalahan saat mengupload foto')
    }
  }

  const closeUploadDialog = () => {
    setShowUploadDialog(false)
    setUploadStatus(null)
    setUploadMessage('')
  }

  const onInstructionItemClick = (instruction: RouteInstruction) => {
    if (selectedRouteForDetail?.polyline) {
      const success = handleInstructionClick(
        instruction,
        selectedRouteForDetail.polyline,
        (lat, lng) => courierMapRef.current?.centerToCoordinate(lat, lng)
      )
      if (success) {
        setShowRouteDetail(false)
      }
    }
  }

  const onOpenRouteDetail = (route: typeof selectedRoute) => {
    if (route) {
      openRouteDetail(route)
      setShowRouteDetail(true)
      setShowRouteSelector(false)
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="fixed inset-0 bg-white dark:bg-slate-950 flex items-center justify-center">
        <div className="text-center space-y-4">
          <motion.div 
            className="w-16 h-16 mx-auto"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          >
            <div className="w-16 h-16 rounded-full border-4 border-blue-200 dark:border-blue-900 border-t-blue-500" />
          </motion.div>
          <p className="text-slate-600 dark:text-slate-400 text-sm">Memuat navigasi...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !job) {
    return (
      <div className="fixed inset-0 bg-white dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Oops!</h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm mb-6">{error || 'Data tidak ditemukan'}</p>
          <button
            onClick={() => router.back()}
            className="px-6 py-3 bg-blue-500 text-white rounded-xl font-medium"
          >
            Kembali
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-slate-900">
      {/* Map Container */}
      <div ref={mapContainerRef} className="absolute inset-0">
        {mapData ? (
          <CourierMap
            ref={courierMapRef}
            key={mapKey}
            currentLocation={mapData.currentLocation}
            senderLocation={mapData.senderLocation}
            receiverLocation={mapData.receiverLocation}
            route={mapData.route}
            layer={mapLayer}
            showTraffic={showTraffic}
            showWaypoints={showWaypoints}
            onRouteCalculated={(info) => setRouteInfo(info)}
            selectedRouteGeometry={selectedRouteGeometry}
            routeColor={selectedRouteId === routeOptions[0]?.id ? '#3b82f6' : selectedRouteId === routeOptions[1]?.id ? '#10b981' : '#f59e0b'}
            highlightedInstruction={highlightedInstruction}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-800">
            <MapPin className="w-12 h-12 text-slate-600" />
          </div>
        )}
      </div>

      {/* Status Bar */}
      <StatusBar
        jobId={jobId}
        status={job.status}
        showTraffic={showTraffic}
        traffic={traffic}
        showMoreMenu={showMoreMenu}
        onToggleMoreMenu={() => setShowMoreMenu(!showMoreMenu)}
        onReportIncident={() => {
          setShowIncidentModal(true)
          setShowMoreMenu(false)
        }}
        onTakePhoto={() => {
          setShowPhotoModal(true)
          setShowMoreMenu(false)
        }}
        onCallRecipient={() => {
          callReceiver()
          setShowMoreMenu(false)
        }}
      />

      {/* Re-route Notification */}
      <ReRouteNotification
        isVisible={isOffRoute}
        isOffRoute={isOffRoute}
        distanceFromRoute={distanceFromRoute}
        isRecalculating={isRecalculating}
        onRecalculate={recalculateRoute}
        onDismiss={() => acknowledgeOffRoute()}
        onAcknowledge={acknowledgeOffRoute}
      />

      {/* Turn-by-Turn Navigation Overlay */}
      {showTurnByTurn && selectedRoute?.instructions && (
        <TurnByTurnOverlay
          instruction={nextInstruction}
          distanceToNext={distanceToNextTurn}
          currentSpeed={effectiveLocation?.speed}
          estimatedTime={dynamicETA > 0 ? dynamicETA : remainingTime}
          isVisible={!!nextInstruction && distanceToNextTurn > 0}
          onDismiss={() => setShowTurnByTurn(false)}
        />
      )}

      {/* Turn-by-Turn Toggle Button (when dismissed) */}
      {!showTurnByTurn && nextInstruction && (
        <button
          onClick={() => setShowTurnByTurn(true)}
          className="absolute top-24 right-4 z-[1000] w-10 h-10 bg-blue-500 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-600 transition-colors"
        >
          <Navigation className="w-5 h-5" />
        </button>
      )}



      {/* Map Controls */}
      <MapControls
        showMapControls={showMapControls}
        mapLayer={mapLayer}
        showTraffic={showTraffic}
        showWaypoints={showWaypoints}
        followMode={followMode}
        rotateMap={rotateMap}
        onToggleMapControls={() => setShowMapControls(!showMapControls)}
        onRefreshMap={refreshMap}
        onOpenGoogleMaps={openGoogleMaps}
        onOpenWaze={openWaze}
        onCenterToLocation={() => {
          if (courierMapRef.current) {
            if (effectiveLocation) {
              courierMapRef.current.centerToCoordinate(effectiveLocation.lat, effectiveLocation.lng)
            } else {
              courierMapRef.current.centerToLocation()
            }
          }
        }}
        onCenterToRoute={() => {
          if (courierMapRef.current) {
            courierMapRef.current.centerToRoute()
          }
        }}
        onToggleFollowMode={() => {
          const newMode = !followMode
          setFollowMode(newMode)
          if (courierMapRef.current) {
            courierMapRef.current.setFollowMode(newMode)
          }
        }}
        onToggleRotateMap={() => {
          const newRotate = !rotateMap
          setRotateMap(newRotate)
          if (courierMapRef.current && effectiveLocation?.heading) {
            courierMapRef.current.setBearing(newRotate ? effectiveLocation.heading : 0)
          }
        }}
        onSetMapLayer={setMapLayer}
        onToggleTraffic={() => setShowTraffic(!showTraffic)}
        onToggleWaypoints={() => setShowWaypoints(!showWaypoints)}
      />

      {/* Route Selector */}
      <RouteSelector
        isOpen={showRouteSelector}
        job={job}
        routes={routeOptions}
        selectedRouteId={selectedRouteId}
        loadingRoutes={loadingRoutes}
        onClose={() => setShowRouteSelector(false)}
        onSelectRoute={handleRouteSelect}
        onOpenDetail={onOpenRouteDetail}
        onOpenGoogleMaps={openGoogleMaps}
      />

      {/* Route Detail Modal */}
      <RouteDetailModal
        isOpen={showRouteDetail}
        route={selectedRouteForDetail}
        job={job}
        onClose={() => setShowRouteDetail(false)}
        onUseRoute={(routeId) => {
          handleRouteSelect(routeId)
          setShowRouteDetail(false)
        }}
        onInstructionClick={onInstructionItemClick}
      />

      {/* Bottom Card */}
      <BottomCard
        isVisible={showBottomCard}
        showRouteSelector={showRouteSelector}
        job={job}
        routeInfo={routeInfo}
        remainingDistance={remainingDistance}
        remainingTime={remainingTime}
        onShowRouteSelector={() => setShowRouteSelector(true)}
        onHide={() => setShowBottomCard(false)}
        onShow={() => setShowBottomCard(true)}
      />

      {/* Sidebar */}
      <Sidebar
        isOpen={showSidebar}
        activeTab={activeTab}
        job={job}
        progress={progress}
        remainingDistance={remainingDistance}
        remainingTime={remainingTime}
        eta={eta}
        traffic={traffic}
        onClose={() => setShowSidebar(false)}
        onSetActiveTab={setActiveTab}
        onCallReceiver={callReceiver}
        onShareLocation={shareLocation}
        onTakePhoto={() => setShowPhotoModal(true)}
        onReportIncident={() => setShowIncidentModal(true)}
      />

      {/* Toggle Sidebar Button */}
      {!showRouteSelector && (
        <button
          onClick={() => setShowSidebar(!showSidebar)}
          className="absolute bottom-4 left-4 z-40 w-9 h-9 bg-slate-800 dark:bg-slate-700 text-white rounded-full shadow-lg flex items-center justify-center"
        >
          {showSidebar ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      )}

      {/* Backdrop for Route Selector */}
      {showRouteSelector && (
        <div 
          className="absolute inset-0 bg-black/50 z-[1001]"
          onClick={() => setShowRouteSelector(false)}
        />
      )}

      {/* Modals */}
      <IncidentReportModal
        isOpen={showIncidentModal}
        onClose={() => setShowIncidentModal(false)}
        jobId={jobId}
        trackingCode={job.trackingCode}
        currentLocation={effectiveLocation ? { lat: effectiveLocation.lat, lng: effectiveLocation.lng } : undefined}
      />

      <PhotoCaptureModal
        isOpen={showPhotoModal}
        onClose={() => setShowPhotoModal(false)}
        onPhotoCapture={handlePhotoCapture}
        jobId={jobId}
      />

      {/* Upload Result Dialog */}
      {showUploadDialog && (
        <>
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[2000]"
            onClick={closeUploadDialog}
          />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-slate-800 rounded-2xl shadow-2xl z-[2001] p-6">
            <div className="text-center">
              {uploadStatus === 'success' && (
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
              {uploadStatus === 'error' && (
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
              )}
              {!uploadStatus && (
                <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              )}
              
              <p className="text-white font-medium mb-6">{uploadMessage}</p>
              
              <button
                onClick={closeUploadDialog}
                className={`px-6 py-3 rounded-xl font-medium w-full ${
                  uploadStatus === 'success' 
                    ? 'bg-green-500 hover:bg-green-600 text-white' 
                    : uploadStatus === 'error'
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-slate-600 text-slate-300'
                }`}
              >
                {uploadStatus === 'success' ? 'OK' : uploadStatus === 'error' ? 'Coba Lagi' : 'Tunggu...'}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Mock Location Demo - Only shows when mockLocation=true in URL */}
      {isMockEnabled && (
        <MockLocationDemo 
          mockLocationInstance={mockLocation}
          onLocationUpdate={(loc) => {
            // Location updates handled by useMockLocation hook
          }}
        />
      )}
    </div>
  )
}
