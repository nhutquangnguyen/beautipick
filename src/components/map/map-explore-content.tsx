'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import dynamic from 'next/dynamic'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  MapPin,
  Loader2,
  ArrowLeft,
  Search,
  X,
  ChevronUp,
  ChevronDown,
  Navigation,
  Star,
  Locate,
  Minus,
  Plus,
} from 'lucide-react'
import Link from 'next/link'
import type { Salon } from '@/types/database'

const ExploreMap = dynamic(
  () => import('@/components/map/explore-map').then(mod => mod.ExploreMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-muted animate-pulse flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    ),
  }
)

interface SalonWithDistance extends Salon {
  distance: number
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`
  }
  return `${km.toFixed(1)}km`
}

type PanelState = 'collapsed' | 'peek' | 'expanded'

export function MapExploreContent() {
  const [allSalons, setAllSalons] = useState<SalonWithDistance[]>([])
  const [filteredSalons, setFilteredSalons] = useState<SalonWithDistance[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [locationDenied, setLocationDenied] = useState(false)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [selectedSalon, setSelectedSalon] = useState<SalonWithDistance | null>(null)
  const [visibleSalonIds, setVisibleSalonIds] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [panelState, setPanelState] = useState<PanelState>('peek')
  const [mapRef, setMapRef] = useState<{ centerOn: (lat: number, lng: number) => void; zoomIn: () => void; zoomOut: () => void } | null>(null)

  const fetchNearbySalons = useCallback(async (latitude: number, longitude: number) => {
    const supabase = createClient()

    const { data: salonsData, error: fetchError } = await supabase
      .from('salons')
      .select('*')
      .not('latitude', 'is', null)
      .not('longitude', 'is', null)

    if (fetchError) {
      setError('Failed to fetch salons')
      setLoading(false)
      return
    }

    const salonsWithDistance = (salonsData as Salon[])
      .map((salon) => ({
        ...salon,
        distance: calculateDistance(
          latitude,
          longitude,
          salon.latitude!,
          salon.longitude!
        ),
      }))
      .sort((a, b) => a.distance - b.distance)

    setAllSalons(salonsWithDistance)
    setFilteredSalons(salonsWithDistance)
    setUserLocation({ lat: latitude, lng: longitude })
    setLoading(false)
  }, [])

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchNearbySalons(position.coords.latitude, position.coords.longitude)
        },
        (err) => {
          console.error('Geolocation error:', err)
          if (err.code === err.PERMISSION_DENIED) {
            setLocationDenied(true)
          } else {
            setError('Could not get your location')
          }
          setLoading(false)
        },
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 300000,
        }
      )
    } else {
      setError('Geolocation is not supported by your browser')
      setLoading(false)
    }
  }, [fetchNearbySalons])

  // Filter salons based on search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredSalons(allSalons)
      return
    }

    const query = searchQuery.toLowerCase()
    const filtered = allSalons.filter(
      (salon) =>
        salon.name.toLowerCase().includes(query) ||
        salon.address?.toLowerCase().includes(query) ||
        salon.category_name?.toLowerCase().includes(query)
    )
    setFilteredSalons(filtered)
  }, [searchQuery, allSalons])

  const handleVisibleSalonsChange = useCallback((ids: string[]) => {
    setVisibleSalonIds((prev) => {
      const prevSorted = [...prev].sort().join(',')
      const newSorted = [...ids].sort().join(',')
      if (prevSorted === newSorted) return prev
      return ids
    })
  }, [])

  const handleSalonSelect = (salon: SalonWithDistance | null) => {
    setSelectedSalon(salon)
    if (salon) {
      setPanelState('peek')
    }
  }

  const handleSalonClick = (salon: SalonWithDistance) => {
    setSelectedSalon(salon)
    if (salon.latitude && salon.longitude && mapRef) {
      mapRef.centerOn(salon.latitude, salon.longitude)
    }
  }

  const handleMyLocation = () => {
    if (userLocation && mapRef) {
      mapRef.centerOn(userLocation.lat, userLocation.lng)
    }
  }

  // Visible salons sorted by distance
  const visibleSalons =
    visibleSalonIds.length > 0
      ? filteredSalons.filter((s) => visibleSalonIds.includes(s.id)).sort((a, b) => a.distance - b.distance)
      : filteredSalons.slice(0, 15)

  if (locationDenied) {
    return (
      <div className="h-screen flex items-center justify-center bg-muted/30">
        <div className="text-center p-8">
          <MapPin className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-semibold mb-2">Enable Location Access</h2>
          <p className="text-muted-foreground mb-6">
            Allow location access to explore salons near you on the map
          </p>
          <div className="flex gap-3 justify-center">
            <Link href="/">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-muted/30">
        <div className="text-center p-8">
          <p className="text-muted-foreground mb-4">{error}</p>
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Finding salons near you...</span>
      </div>
    )
  }

  return (
    <div className="h-screen w-screen overflow-hidden relative">
      {/* Full Screen Map */}
      {userLocation && (
        <ExploreMap
          salons={filteredSalons}
          userLocation={userLocation}
          selectedSalonId={selectedSalon?.id}
          onSalonSelect={handleSalonSelect}
          onVisibleSalonsChange={handleVisibleSalonsChange}
          onMapReady={setMapRef}
        />
      )}

      {/* Floating Search Bar */}
      <div className="absolute top-4 left-4 right-4 md:left-4 md:right-auto md:w-96 z-[1000]">
        <div className="bg-white rounded-xl shadow-lg border">
          <div className="flex items-center gap-2 p-2">
            <Link href="/">
              <Button variant="ghost" size="icon" className="shrink-0">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search salons..."
                className="pl-9 pr-8 h-10 border-0 bg-muted/50 rounded-lg focus-visible:ring-1"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-muted rounded"
                >
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Map Controls - Right Side */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 z-[1000] flex flex-col gap-2">
        <Button
          variant="secondary"
          size="icon"
          className="h-10 w-10 rounded-full shadow-lg bg-white hover:bg-gray-50"
          onClick={() => mapRef?.zoomIn()}
        >
          <Plus className="h-5 w-5" />
        </Button>
        <Button
          variant="secondary"
          size="icon"
          className="h-10 w-10 rounded-full shadow-lg bg-white hover:bg-gray-50"
          onClick={() => mapRef?.zoomOut()}
        >
          <Minus className="h-5 w-5" />
        </Button>
        <div className="h-2" />
        <Button
          variant="secondary"
          size="icon"
          className="h-10 w-10 rounded-full shadow-lg bg-white hover:bg-gray-50"
          onClick={handleMyLocation}
        >
          <Locate className="h-5 w-5" />
        </Button>
      </div>

      {/* Selected Salon Card - Floating */}
      {selectedSalon && panelState !== 'expanded' && (
        <div className="absolute bottom-28 md:bottom-8 left-4 right-4 md:left-4 md:right-auto md:w-96 z-[1000]">
          <Link href={`/salon/${selectedSalon.slug}`}>
            <div className="bg-white rounded-xl shadow-xl border p-4 hover:shadow-2xl transition-shadow">
              <div className="flex gap-4">
                {selectedSalon.cover_image ? (
                  <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={selectedSalon.cover_image}
                      alt={selectedSalon.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-24 h-24 rounded-lg bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-2xl font-bold">
                      {selectedSalon.name.charAt(0)}
                    </span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-lg line-clamp-1">{selectedSalon.name}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{selectedSalon.rating.toFixed(1)}</span>
                    </div>
                    <span className="text-muted-foreground text-sm">
                      ({selectedSalon.review_count} reviews)
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
                    <Navigation className="h-4 w-4" />
                    <span>{formatDistance(selectedSalon.distance)} away</span>
                  </div>
                  {selectedSalon.category_name && (
                    <span className="inline-block mt-2 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                      {selectedSalon.category_name}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Link>
          <button
            onClick={() => setSelectedSalon(null)}
            className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md border hover:bg-gray-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Bottom Panel - Mobile Style List */}
      <div
        className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl border-t z-[1001] transition-all duration-300 ${
          panelState === 'collapsed'
            ? 'h-16'
            : panelState === 'peek'
            ? 'h-48 md:h-56'
            : 'h-[70vh]'
        }`}
      >
        {/* Handle */}
        <button
          className="w-full pt-3 pb-2 flex justify-center"
          onClick={() => {
            if (panelState === 'collapsed') setPanelState('peek')
            else if (panelState === 'peek') setPanelState('expanded')
            else setPanelState('peek')
          }}
        >
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </button>

        {/* Panel Header */}
        <div className="px-4 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-semibold">{visibleSalons.length} salons</span>
            <span className="text-muted-foreground text-sm">in this area</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (panelState === 'expanded') setPanelState('collapsed')
              else setPanelState('expanded')
            }}
          >
            {panelState === 'expanded' ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronUp className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Salon List */}
        {panelState !== 'collapsed' && (
          <div className="px-4 overflow-y-auto" style={{ height: 'calc(100% - 60px)' }}>
            <div className="space-y-3 pb-4">
              {visibleSalons.map((salon) => (
                <button
                  key={salon.id}
                  onClick={() => handleSalonClick(salon)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    selectedSalon?.id === salon.id
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'border-transparent bg-muted/50 hover:bg-muted'
                  }`}
                >
                  <div className="flex gap-3">
                    {salon.cover_image ? (
                      <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={salon.cover_image}
                          alt={salon.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-lg font-bold">
                          {salon.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium line-clamp-1">{salon.name}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="flex items-center gap-1 text-sm">
                          <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                          <span>{salon.rating.toFixed(1)}</span>
                        </div>
                        <span className="text-muted-foreground text-xs">
                          ({salon.review_count})
                        </span>
                        <span className="text-muted-foreground text-xs">•</span>
                        <span className="text-muted-foreground text-xs">
                          {formatDistance(salon.distance)}
                        </span>
                      </div>
                      {salon.category_name && (
                        <span className="text-xs text-muted-foreground">{salon.category_name}</span>
                      )}
                    </div>
                  </div>
                </button>
              ))}

              {visibleSalons.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  {searchQuery
                    ? 'No salons match your search'
                    : 'No salons in current view. Pan or zoom the map to explore.'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
