'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { CategoryNearby } from './category-nearby'
import { MapPin, Loader2, Map } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import type { Salon } from '@/types/database'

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

export function NearbyCategories() {
  const [salons, setSalons] = useState<SalonWithDistance[]>([])
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const [locationDenied, setLocationDenied] = useState(false)

  const fetchSalons = useCallback(async (latitude: number, longitude: number) => {
    const supabase = createClient()

    const { data: salonsData, error } = await supabase
      .from('salons')
      .select('*')
      .not('latitude', 'is', null)
      .not('longitude', 'is', null)

    if (error) {
      console.error('Error fetching salons:', error)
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

    setSalons(salonsWithDistance)
    setLoading(false)
  }, [])

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }
          setUserLocation(location)
          fetchSalons(location.lat, location.lng)
        },
        (err) => {
          console.error('Geolocation error:', err)
          if (err.code === err.PERMISSION_DENIED) {
            setLocationDenied(true)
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
      setLoading(false)
    }
  }, [fetchSalons])

  if (locationDenied) {
    return (
      <section className="py-10">
        <div className="container mx-auto px-4">
          <div className="text-center py-10 bg-muted/30 rounded-xl">
            <MapPin className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
            <h3 className="font-semibold mb-1">Enable Location Access</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Allow location access to discover salons near you
            </p>
            <Button
              onClick={() => window.location.reload()}
              variant="outline"
              size="sm"
            >
              Try Again
            </Button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-10">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold">Near you</h2>
          </div>
          <Link href="/map-explore">
            <Button variant="outline" size="sm" className="gap-1.5">
              <Map className="h-4 w-4" />
              <span className="hidden sm:inline">Explore Map</span>
            </Button>
          </Link>
        </div>

        {/* Three Category Columns */}
        <div className="grid md:grid-cols-3 gap-6">
          <CategoryNearby
            category="Hair Salon"
            userLocation={userLocation}
            salons={salons}
            loading={loading}
          />
          <CategoryNearby
            category="Nail Salon"
            userLocation={userLocation}
            salons={salons}
            loading={loading}
          />
          <CategoryNearby
            category="Spa"
            userLocation={userLocation}
            salons={salons}
            loading={loading}
          />
        </div>
      </div>
    </section>
  )
}
