'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { X, Scissors, Hand, Sparkles } from 'lucide-react'
import { useCallback } from 'react'

const categoryOptions = [
  { value: 'Hair Salon', label: 'Hair Salon', icon: Scissors },
  { value: 'Nail Salon', label: 'Nail Salon', icon: Hand },
  { value: 'Spa', label: 'Spa & Massage', icon: Sparkles },
]

const priceOptions = [
  { value: '1', label: '$' },
  { value: '2', label: '$$' },
  { value: '3', label: '$$$' },
  { value: '4', label: '$$$$' },
]

export function SalonFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateFilter = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) {
        params.set(key, value)
      } else {
        params.delete(key)
      }
      router.push(`/salons?${params.toString()}`)
    },
    [router, searchParams]
  )

  const clearAllFilters = () => {
    const q = searchParams.get('q')
    const location = searchParams.get('location')
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (location) params.set('location', location)
    router.push(`/salons?${params.toString()}`)
  }

  const currentCategory = searchParams.get('category')
  const currentPrice = searchParams.get('price')

  const hasFilters = currentCategory || currentPrice

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Filters</CardTitle>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearAllFilters}>
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Category Filter */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Category</Label>
          <div className="flex flex-col gap-2">
            {categoryOptions.map((option) => {
              const Icon = option.icon
              return (
                <Button
                  key={option.value}
                  variant={currentCategory === option.value ? 'default' : 'outline'}
                  size="sm"
                  className="justify-start gap-2"
                  onClick={() =>
                    updateFilter('category', currentCategory === option.value ? null : option.value)
                  }
                >
                  <Icon className="h-4 w-4" />
                  {option.label}
                </Button>
              )
            })}
          </div>
        </div>

        {/* Price Range Filter */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Price Range</Label>
          <div className="flex flex-wrap gap-2">
            {priceOptions.map((option) => (
              <Button
                key={option.value}
                variant={currentPrice === option.value ? 'default' : 'outline'}
                size="sm"
                onClick={() =>
                  updateFilter('price', currentPrice === option.value ? null : option.value)
                }
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
