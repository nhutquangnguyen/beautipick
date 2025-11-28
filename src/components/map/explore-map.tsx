'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import 'leaflet.markercluster'
import type { Salon } from '@/types/database'

interface SalonWithDistance extends Salon {
  distance: number
}

interface MapControls {
  centerOn: (lat: number, lng: number) => void
  zoomIn: () => void
  zoomOut: () => void
}

interface ExploreMapProps {
  salons: SalonWithDistance[]
  userLocation: { lat: number; lng: number }
  onSalonSelect?: (salon: SalonWithDistance | null) => void
  onVisibleSalonsChange?: (salonIds: string[]) => void
  selectedSalonId?: string
  onMapReady?: (controls: MapControls) => void
}

// Create user location marker with pulsing effect
function createUserIcon() {
  return L.divIcon({
    className: 'custom-marker user-marker',
    html: `
      <div style="position: relative;">
        <div style="
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 40px;
          height: 40px;
          background: rgba(34, 197, 94, 0.2);
          border-radius: 50%;
          animation: pulse 2s ease-out infinite;
        "></div>
        <div style="
          position: relative;
          width: 18px;
          height: 18px;
          background: #22c55e;
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        "></div>
      </div>
    `,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  })
}

// Create salon avatar marker
function createAvatarIcon(imageUrl: string | null, isSelected: boolean, salonName: string) {
  const size = isSelected ? 52 : 40
  const borderColor = isSelected ? '#e91e63' : '#6366f1'
  const borderWidth = isSelected ? 4 : 3
  const initial = salonName ? salonName.charAt(0).toUpperCase() : '?'
  const innerSize = size - borderWidth * 2

  return L.divIcon({
    className: `custom-marker avatar-marker ${isSelected ? 'selected' : ''}`,
    html: `
      <div style="
        position: relative;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        border: ${borderWidth}px solid ${borderColor};
        box-shadow: ${isSelected ? '0 4px 20px rgba(233, 30, 99, 0.4)' : '0 2px 10px rgba(0,0,0,0.25)'};
        background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: ${isSelected ? 18 : 15}px;
        font-weight: 600;
        transition: all 0.2s ease;
        overflow: hidden;
        ${isSelected ? 'transform: scale(1.1);' : ''}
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
  const size = count > 50 ? 56 : count > 20 ? 48 : 42
  return L.divIcon({
    className: 'custom-cluster-marker',
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #e91e63 100%);
        border: 3px solid white;
        box-shadow: 0 4px 14px rgba(99, 102, 241, 0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: ${size > 48 ? 16 : 14}px;
        font-weight: 700;
        cursor: pointer;
      ">
        ${count}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

export function ExploreMap({
  salons,
  userLocation,
  onSalonSelect,
  onVisibleSalonsChange,
  selectedSalonId,
  onMapReady,
}: ExploreMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const clusterGroupRef = useRef<L.MarkerClusterGroup | null>(null)
  const markersRef = useRef<Map<string, L.Marker>>(new Map())
  const [isMapReady, setIsMapReady] = useState(false)

  // Get salons visible in current map bounds
  const updateVisibleSalons = useCallback(() => {
    const map = mapInstanceRef.current
    if (!map || !onVisibleSalonsChange || !isMapReady) return

    try {
      const bounds = map.getBounds()
      const zoom = map.getZoom()

      const visibleSalons = salons
        .filter((salon) => {
          if (!salon.latitude || !salon.longitude) return false
          return bounds.contains([salon.latitude, salon.longitude])
        })
        .sort((a, b) => a.distance - b.distance)

      // Limit visible salons based on zoom
      const maxVisible = zoom >= 14 ? 20 : visibleSalons.length
      const visibleIds = visibleSalons.slice(0, maxVisible).map((salon) => salon.id)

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
    const validSalons = salons.filter((s) => s.latitude && s.longitude)
    if (validSalons.length === 0) return

    const allLats = [userLocation.lat, ...validSalons.map((s) => s.latitude!)]
    const allLngs = [userLocation.lng, ...validSalons.map((s) => s.longitude!)]
    const bounds = L.latLngBounds(
      [Math.min(...allLats) - 0.01, Math.min(...allLngs) - 0.01],
      [Math.max(...allLats) + 0.01, Math.max(...allLngs) + 0.01]
    )

    // Initialize map
    const map = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: false,
    })

    // Use CartoDB Voyager for a modern look
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(map)

    // Add user location marker (not clustered)
    L.marker([userLocation.lat, userLocation.lng], {
      icon: createUserIcon(),
      zIndexOffset: 1000,
    }).addTo(map)

    // Create marker cluster group
    const clusterGroup = L.markerClusterGroup({
      maxClusterRadius: 50,
      spiderfyOnMaxZoom: false,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      disableClusteringAtZoom: 16,
      iconCreateFunction: (cluster) => {
        const count = cluster.getChildCount()
        return createClusterIcon(count)
      },
    })

    // Add all salon markers
    validSalons.forEach((salon) => {
      const marker = L.marker([salon.latitude!, salon.longitude!], {
        icon: createAvatarIcon(salon.cover_image, salon.id === selectedSalonId, salon.name),
      }).on('click', () => {
        onSalonSelect?.(salon)
        map.setView([salon.latitude!, salon.longitude!], Math.max(map.getZoom(), 15), {
          animate: true,
        })
      })

      clusterGroup.addLayer(marker)
      markersRef.current.set(salon.id, marker)
    })

    map.addLayer(clusterGroup)
    clusterGroupRef.current = clusterGroup
    mapInstanceRef.current = map

    // Fit bounds after map is created
    map.fitBounds(bounds, { padding: [80, 80] })

    // Mark map as ready after it's loaded
    map.whenReady(() => {
      setIsMapReady(true)

      // Expose map controls
      if (onMapReady) {
        onMapReady({
          centerOn: (lat: number, lng: number) => {
            map.setView([lat, lng], Math.max(map.getZoom(), 15), { animate: true })
          },
          zoomIn: () => {
            map.zoomIn()
          },
          zoomOut: () => {
            map.zoomOut()
          },
        })
      }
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

  return (
    <div className="w-full h-full">
      <div ref={mapRef} className="w-full h-full" />

      {/* Custom CSS */}
      <style jsx global>{`
        @keyframes pulse {
          0% {
            transform: translate(-50%, -50%) scale(0.5);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, -50%) scale(2);
            opacity: 0;
          }
        }
        .custom-marker {
          background: transparent !important;
          border: none !important;
        }
        .avatar-marker {
          transition: transform 0.2s ease;
        }
        .avatar-marker:hover {
          transform: scale(1.15);
          z-index: 1000 !important;
        }
        .avatar-marker.selected {
          z-index: 999 !important;
        }
        .custom-cluster-marker {
          background: transparent !important;
          border: none !important;
        }
        .custom-cluster-marker:hover > div {
          transform: scale(1.1);
          box-shadow: 0 6px 20px rgba(99, 102, 241, 0.5);
        }
        .marker-cluster {
          background: transparent !important;
        }
        .marker-cluster div {
          background: transparent !important;
        }
        .leaflet-container {
          font-family: inherit;
        }
      `}</style>
    </div>
  )
}
