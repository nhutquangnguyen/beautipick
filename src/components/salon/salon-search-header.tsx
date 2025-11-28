'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Search, X, Star, Scissors, Hand, Sparkles } from 'lucide-react'

const categoryIcons: Record<string, typeof Scissors> = {
  'Hair Salon': Scissors,
  'Nail Salon': Hand,
  'Spa': Sparkles,
}

const priceLabels: Record<string, string> = {
  '1': '$',
  '2': '$$',
  '3': '$$$',
  '4': '$$$$',
}

export function SalonSearchHeader() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '')

  const currentCategory = searchParams.get('category')
  const currentRating = searchParams.get('rating')
  const currentPrice = searchParams.get('price')
  const currentLocation = searchParams.get('location')
  const isFeatured = searchParams.get('featured') === 'true'

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams(searchParams.toString())
    if (searchQuery.trim()) {
      params.set('q', searchQuery.trim())
    } else {
      params.delete('q')
    }
    router.push(`/salons?${params.toString()}`)
  }

  const removeFilter = (key: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete(key)
    router.push(`/salons?${params.toString()}`)
  }

  const clearAllFilters = () => {
    router.push('/salons')
  }

  const activeFilters: { key: string; label: string; icon?: typeof Scissors }[] = []

  if (currentCategory) {
    activeFilters.push({
      key: 'category',
      label: currentCategory,
      icon: categoryIcons[currentCategory],
    })
  }
  if (currentRating) {
    activeFilters.push({ key: 'rating', label: `${currentRating}+ stars` })
  }
  if (currentPrice) {
    activeFilters.push({ key: 'price', label: priceLabels[currentPrice] || currentPrice })
  }
  if (currentLocation) {
    activeFilters.push({ key: 'location', label: currentLocation })
  }
  if (isFeatured) {
    activeFilters.push({ key: 'featured', label: 'Featured' })
  }

  const hasActiveFilters = activeFilters.length > 0
  const currentQuery = searchParams.get('q')

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <form onSubmit={handleSearch}>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search salons, services, or areas..."
              className="pl-10 h-11"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button type="submit" className="h-11 px-6">
            Search
          </Button>
        </div>
      </form>

      {/* Active Filters */}
      {(hasActiveFilters || currentQuery) && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Active filters:</span>

          {currentQuery && (
            <Badge variant="secondary" className="gap-1 pr-1">
              <Search className="h-3 w-3" />
              &quot;{currentQuery}&quot;
              <Button
                variant="ghost"
                size="icon"
                className="h-4 w-4 p-0 hover:bg-transparent"
                onClick={() => removeFilter('q')}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}

          {activeFilters.map((filter) => {
            const Icon = filter.icon
            return (
              <Badge key={filter.key} variant="secondary" className="gap-1 pr-1">
                {Icon ? (
                  <Icon className="h-3 w-3" />
                ) : filter.key === 'rating' ? (
                  <Star className="h-3 w-3 fill-current" />
                ) : null}
                {filter.label}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-4 w-4 p-0 hover:bg-transparent"
                  onClick={() => removeFilter(filter.key)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            )
          })}

          {(hasActiveFilters || currentQuery) && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 text-xs text-muted-foreground"
              onClick={clearAllFilters}
            >
              Clear all
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
