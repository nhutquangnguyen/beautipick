'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import 'leaflet.markercluster'
import { Navigation, Star } from 'lucide-react'
import Link from 'next/link'
import type { Salon } from '@/types/database'

interface SalonWithDistance extends Salon {
  distance: number
}

interface NearbyMapProps {
  salons: SalonWithDistance[]
  userLocation: { lat: number; lng: number }
  onSalonSelect?: (salon: SalonWithDistance | null) => void
  onVisibleSalonsChange?: (salonIds: string[]) => void
  selectedSalonId?: string
}

function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`
  }
  return `${km.toFixed(1)}km`
}

// Create user location marker
function createUserIcon() {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        width: 16px;
        height: 16px;
        background: #22c55e;
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      "></div>
    `,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  })
}

// Create salon avatar marker
function createAvatarIcon(imageUrl: string | null, isSelected: boolean, salonName: string) {
  const size = isSelected ? 48 : 40
  const borderColor = isSelected ? '#e91e63' : '#6366f1'
  const borderWidth = isSelected ? 3 : 2
  const initial = salonName ? salonName.charAt(0).toUpperCase() : '?'
  const innerSize = size - borderWidth * 2

  // Always show initials as background, overlay image on top if available
  // This ensures fallback is always visible if image fails
  return L.divIcon({
    className: 'custom-marker avatar-marker',
    html: `
      <div style="
        position: relative;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        border: ${borderWidth}px solid ${borderColor};
        box-shadow: 0 2px 10px rgba(0,0,0,0.25);
        background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: ${isSelected ? 18 : 16}px;
        font-weight: 600;
        transition: all 0.2s ease;
        overflow: hidden;
      ">
        <span style="position: absolute; z-index: 1;">${initial}</span>
        ${imageUrl ? `
          <img
            src="${imageUrl}"
            alt=""
            style="
              position: absolute;
              top: 0;
              left: 0;
              width: ${innerSize}px;
              height: ${innerSize}px;
              object-fit: cover;
              border-radius: 50%;
              z-index: 2;
            "
            onerror="this.style.display='none';"
          />
        ` : ''}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

// Create custom cluster icon
function createClusterIcon(count: number) {
  const size = count > 50 ? 56 : count > 20 ? 48 : 40
  return L.divIcon({
    className: 'custom-cluster-marker',
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #e91e63 100%);
        border: 3px solid white;
        box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: ${size > 48 ? 16 : 14}px;
        font-weight: 700;
        transition: all 0.2s ease;
      ">
        ${count}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

export function NearbyMap({ salons, userLocation, onSalonSelect, onVisibleSalonsChange, selectedSalonId }: NearbyMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const clusterGroupRef = useRef<L.MarkerClusterGroup | null>(null)
  const markersRef = useRef<Map<string, L.Marker>>(new Map())
  const [hoveredSalon, setHoveredSalon] = useState<SalonWithDistance | null>(null)
  const [isMapReady, setIsMapReady] = useState(false)

  // Get salons visible in current map bounds (max 10 when zoomed in)
  const updateVisibleSalons = useCallback(() => {
    const map = mapInstanceRef.current
    if (!map || !onVisibleSalonsChange || !isMapReady) return

    try {
      const bounds = map.getBounds()
      const zoom = map.getZoom()

      // Get visible salons sorted by distance
      const visibleSalons = salons
        .filter(salon => {
          if (!salon.latitude || !salon.longitude) return false
          return bounds.contains([salon.latitude, salon.longitude])
        })
        .sort((a, b) => a.distance - b.distance)

      // Limit to 10 when zoomed in (zoom level 14+)
      const maxVisible = zoom >= 14 ? 10 : visibleSalons.length
      const visibleIds = visibleSalons.slice(0, maxVisible).map(salon => salon.id)

      onVisibleSalonsChange(visibleIds)
    } catch {
      // Map not ready yet, ignore
    }
  }, [salons, onVisibleSalonsChange, isMapReady])

  // Initialize map
  useEffect(() => {
    if (!mapRef.current) return

    // Clean up existing map if any
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove()
      mapInstanceRef.current = null
      clusterGroupRef.current = null
      markersRef.current.clear()
    }

    // Calculate bounds
    const validSalons = salons.filter(s => s.latitude && s.longitude)
    if (validSalons.length === 0) return

    const allLats = [userLocation.lat, ...validSalons.map(s => s.latitude!)]
    const allLngs = [userLocation.lng, ...validSalons.map(s => s.longitude!)]
    const bounds = L.latLngBounds(
      [Math.min(...allLats) - 0.005, Math.min(...allLngs) - 0.005],
      [Math.max(...allLats) + 0.005, Math.max(...allLngs) + 0.005]
    )

    // Initialize map with modern tile layer
    const map = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: false,
    })

    // Use CartoDB Positron for a clean, modern look
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(map)

    // Add zoom control to bottom right
    L.control.zoom({ position: 'bottomright' }).addTo(map)

    // Add user location marker (not clustered)
    L.marker([userLocation.lat, userLocation.lng], {
      icon: createUserIcon(),
      zIndexOffset: 1000,
    })
      .addTo(map)
      .bindTooltip('You are here', {
        permanent: false,
        direction: 'top',
        className: 'custom-tooltip',
      })

    // Create marker cluster group with custom settings
    // Max 6 clusters when zoomed out, max 10 individual markers when zoomed in
    const clusterGroup = L.markerClusterGroup({
      maxClusterRadius: 80, // Cluster markers within 80px radius
      spiderfyOnMaxZoom: false, // Don't spiderfy, just show markers
      showCoverageOnHover: false, // Don't show cluster bounds on hover
      zoomToBoundsOnClick: true, // Zoom in when clicking cluster
      disableClusteringAtZoom: 16, // Show individual markers at zoom level 16+
      iconCreateFunction: (cluster) => {
        const count = cluster.getChildCount()
        return createClusterIcon(count)
      },
    })

    // Add salon markers to cluster group (limit to 10 closest for performance)
    // Sort by distance and take closest salons
    const sortedSalons = [...validSalons].sort((a, b) => a.distance - b.distance)
    const salonsToShow = sortedSalons.slice(0, Math.min(sortedSalons.length, 50)) // Keep up to 50 for clustering

    salonsToShow.forEach((salon) => {
      const marker = L.marker([salon.latitude!, salon.longitude!], {
        icon: createAvatarIcon(salon.cover_image, salon.id === selectedSalonId, salon.name),
      })
        .on('click', () => {
          onSalonSelect?.(salon)
        })
        .on('mouseover', () => {
          setHoveredSalon(salon)
        })
        .on('mouseout', () => {
          setHoveredSalon(null)
        })

      clusterGroup.addLayer(marker)
      markersRef.current.set(salon.id, marker)
    })

    map.addLayer(clusterGroup)
    clusterGroupRef.current = clusterGroup
    mapInstanceRef.current = map

    // Fit bounds after map is created
    map.fitBounds(bounds, { padding: [40, 40] })

    // Mark map as ready after it's loaded
    map.whenReady(() => {
      setIsMapReady(true)
    })

    // Listen for map move/zoom to update visible salons
    map.on('moveend', () => {
      if (mapInstanceRef.current) {
        updateVisibleSalons()
      }
    })

    return () => {
      setIsMapReady(false)
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
      clusterGroupRef.current = null
      markersRef.current.clear()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userLocation.lat, userLocation.lng, salons.length])

  // Update visible salons when map becomes ready
  useEffect(() => {
    if (isMapReady) {
      updateVisibleSalons()
    }
  }, [isMapReady, updateVisibleSalons])

  // Update marker styles when selection changes
  useEffect(() => {
    if (!isMapReady) return

    salons.forEach((salon) => {
      const marker = markersRef.current.get(salon.id)
      if (marker) {
        marker.setIcon(createAvatarIcon(salon.cover_image, salon.id === selectedSalonId, salon.name))
      }
    })
  }, [selectedSalonId, salons, isMapReady])

  const displaySalon = hoveredSalon || salons.find(s => s.id === selectedSalonId)

  return (
    <div className="relative w-full h-[280px] rounded-2xl overflow-hidden border shadow-sm">
      {/* Map Container */}
      <div ref={mapRef} className="w-full h-full z-0" />

      {/* Floating Info Card */}
      {displaySalon && (
        <Link href={`/salon/${displaySalon.slug}`}>
          <div className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-72 bg-white rounded-xl shadow-lg border p-3 z-[1000] hover:shadow-xl transition-shadow">
            <div className="flex gap-3">
              {displaySalon.cover_image && (
                <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={displaySalon.cover_image}
                    alt={displaySalon.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm line-clamp-1">{displaySalon.name}</h4>
                <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span>{displaySalon.rating.toFixed(1)}</span>
                  <span>({displaySalon.review_count})</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                  <Navigation className="h-3 w-3" />
                  <span>{formatDistance(displaySalon.distance)} away</span>
                </div>
              </div>
            </div>
          </div>
        </Link>
      )}

      {/* Legend */}
      <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm rounded-lg px-3 py-2 text-xs shadow-sm border z-[1000]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-green-500 border-2 border-white shadow" />
            <span className="text-muted-foreground">You</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary to-purple-500 border-2 border-white shadow" />
            <span className="text-muted-foreground">Salons</span>
          </div>
        </div>
      </div>

      {/* Custom CSS for tooltips */}
      <style jsx global>{`
        .custom-tooltip {
          background: white;
          border: none;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          padding: 6px 10px;
          font-size: 12px;
          font-weight: 500;
        }
        .custom-tooltip::before {
          border-top-color: white;
        }
        .leaflet-control-zoom {
          border: none !important;
          border-radius: 12px !important;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15) !important;
        }
        .leaflet-control-zoom a {
          width: 32px !important;
          height: 32px !important;
          line-height: 32px !important;
          font-size: 16px !important;
          color: #374151 !important;
          background: white !important;
          border: none !important;
        }
        .leaflet-control-zoom a:hover {
          background: #f3f4f6 !important;
        }
        .custom-marker {
          background: transparent !important;
          border: none !important;
        }
        .avatar-marker {
          transition: transform 0.2s ease;
        }
        .avatar-marker:hover {
          transform: scale(1.1);
          z-index: 1000 !important;
        }
        .custom-cluster-marker {
          background: transparent !important;
          border: none !important;
        }
        .custom-cluster-marker > div {
          cursor: pointer;
        }
        .custom-cluster-marker:hover > div {
          transform: scale(1.1);
          box-shadow: 0 6px 16px rgba(99, 102, 241, 0.5);
        }
        /* Override default leaflet cluster styles */
        .marker-cluster {
          background: transparent !important;
        }
        .marker-cluster div {
          background: transparent !important;
        }
      `}</style>
    </div>
  )
}
