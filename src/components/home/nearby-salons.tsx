'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { SalonCard } from '@/components/salon/salon-card'
import { Button } from '@/components/ui/button'
import { MapPin, Loader2, ChevronRight, Map } from 'lucide-react'
import Link from 'next/link'
import type { Salon } from '@/types/database'

interface SalonWithDistance extends Salon {
  distance: number
}

interface NearbySalonsProps {
  categoryFilter?: string | null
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

export function NearbySalons({ categoryFilter }: NearbySalonsProps) {
  const [allSalons, setAllSalons] = useState<SalonWithDistance[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [locationDenied, setLocationDenied] = useState(false)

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

  // Filter salons by category
  const filteredSalons = categoryFilter
    ? allSalons.filter(salon =>
        salon.category_name?.toLowerCase().includes(categoryFilter.toLowerCase())
      )
    : allSalons

  // Display top 6 nearest salons
  const displaySalons = filteredSalons.slice(0, 6)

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

  if (error) {
    return null
  }

  if (loading) {
    return (
      <section className="py-10">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <span className="ml-2 text-sm text-muted-foreground">Finding salons near you...</span>
          </div>
        </div>
      </section>
    )
  }

  if (displaySalons.length === 0) {
    return (
      <section className="py-10">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold">Near you</h2>
              {categoryFilter && (
                <span className="text-sm text-muted-foreground">• {categoryFilter}</span>
              )}
            </div>
          </div>
          <div className="text-center py-10 bg-muted/30 rounded-xl">
            <p className="text-muted-foreground">No salons found in this category nearby.</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-10">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold">Near you</h2>
            {categoryFilter && (
              <span className="text-sm text-muted-foreground">• {categoryFilter}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Link href="/map-explore">
              <Button variant="outline" size="sm" className="gap-1.5">
                <Map className="h-4 w-4" />
                <span className="hidden sm:inline">Explore Map</span>
              </Button>
            </Link>
            <Link href={`/salons?sort=distance${categoryFilter ? `&category=${encodeURIComponent(categoryFilter)}` : ''}`}>
              <Button variant="ghost" size="sm" className="text-muted-foreground">
                See all <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Salon Grid - 6 per row */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {displaySalons.map((salon) => (
            <div
              key={salon.id}
              className="relative hover:scale-[1.02] transition-transform duration-200"
            >
              <SalonCard salon={salon} compact />
              <div className="absolute top-2 right-2 bg-background/90 backdrop-blur-sm px-1.5 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-0.5">
                <MapPin className="h-2.5 w-2.5" />
                {formatDistance(salon.distance)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
