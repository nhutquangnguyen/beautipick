'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { SalonCard } from '@/components/salon/salon-card'
import { Button } from '@/components/ui/button'
import { MapPin, Loader2, ChevronRight, Scissors, Hand, Sparkles } from 'lucide-react'
import Link from 'next/link'
import type { Salon } from '@/types/database'
import type { LucideIcon } from 'lucide-react'

interface SalonWithDistance extends Salon {
  distance: number
}

interface CategoryNearbyProps {
  category: 'Hair Salon' | 'Nail Salon' | 'Spa'
  userLocation: { lat: number; lng: number } | null
  salons: SalonWithDistance[]
  loading: boolean
}

const categoryConfig: Record<string, { icon: LucideIcon; label: string; color: string }> = {
  'Hair Salon': { icon: Scissors, label: 'Hair Salon', color: 'text-pink-500' },
  'Nail Salon': { icon: Hand, label: 'Nail Salon', color: 'text-purple-500' },
  'Spa': { icon: Sparkles, label: 'Spa & Massage', color: 'text-blue-500' },
}

function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`
  }
  return `${km.toFixed(1)}km`
}

export function CategoryNearby({ category, userLocation, salons, loading }: CategoryNearbyProps) {
  const config = categoryConfig[category]
  const Icon = config.icon

  // Filter salons by category
  const categorySalons = salons.filter(salon =>
    salon.category_name?.toLowerCase().includes(category.toLowerCase())
  ).slice(0, 4)

  if (loading) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex items-center gap-2 mb-4">
          <Icon className={`h-5 w-5 ${config.color}`} />
          <h3 className="font-semibold">Near you {config.label}</h3>
        </div>
        <div className="flex-1 flex items-center justify-center py-8">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      </div>
    )
  }

  if (categorySalons.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex items-center gap-2 mb-4">
          <Icon className={`h-5 w-5 ${config.color}`} />
          <h3 className="font-semibold">Near you {config.label}</h3>
        </div>
        <div className="flex-1 flex items-center justify-center py-8 bg-muted/30 rounded-lg">
          <p className="text-sm text-muted-foreground">No salons found nearby</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon className={`h-5 w-5 ${config.color}`} />
          <h3 className="font-semibold">Near you {config.label}</h3>
        </div>
        <Link href={`/salons?category=${encodeURIComponent(category)}&sort=distance`}>
          <Button variant="ghost" size="sm" className="text-muted-foreground text-xs h-7 px-2">
            See all <ChevronRight className="h-3 w-3 ml-0.5" />
          </Button>
        </Link>
      </div>

      {/* Salon Grid - 2x2 */}
      <div className="grid grid-cols-2 gap-2">
        {categorySalons.map((salon) => (
          <div
            key={salon.id}
            className="relative hover:scale-[1.02] transition-transform duration-200"
          >
            <SalonCard salon={salon} compact />
            <div className="absolute top-1.5 right-1.5 bg-background/90 backdrop-blur-sm px-1.5 py-0.5 rounded-full text-[9px] font-medium flex items-center gap-0.5">
              <MapPin className="h-2 w-2" />
              {formatDistance(salon.distance)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
