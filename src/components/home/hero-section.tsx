'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, Scissors, Hand, Sparkles, X } from 'lucide-react'

const categoryPills = [
  { name: 'Hair Salon', value: 'Hair Salon', icon: Scissors },
  { name: 'Nail Salon', value: 'Nail Salon', icon: Hand },
  { name: 'Spa & Massage', value: 'Spa', icon: Sparkles },
]

interface HeroSectionProps {
  categoryFilter?: string | null
  onCategoryChange?: (category: string | null) => void
}

export function HeroSection({ categoryFilter, onCategoryChange }: HeroSectionProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()

    if (searchQuery.trim()) {
      params.set('q', searchQuery.trim())
    }

    // Preserve the selected category
    if (categoryFilter) {
      params.set('category', categoryFilter)
    }

    const queryString = params.toString()
    router.push(queryString ? `/salons?${queryString}` : '/salons')
  }

  const handleCategoryClick = (value: string) => {
    if (onCategoryChange) {
      // Toggle: if already selected, clear it; otherwise set it
      onCategoryChange(categoryFilter === value ? null : value)
    } else {
      // Fallback to URL navigation if no callback provided
      const params = new URLSearchParams()
      if (categoryFilter !== value) {
        params.set('category', value)
      }
      const queryString = params.toString()
      router.push(queryString ? `/?${queryString}` : '/')
    }
  }

  const handleClearCategory = () => {
    if (onCategoryChange) {
      onCategoryChange(null)
    } else {
      router.push('/')
    }
  }

  return (
    <section className="py-12 md:py-20 bg-gradient-to-b from-primary/5 to-background">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          {/* Headline */}
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            Skip the guesswork.
            <br />
            <span className="text-primary">Find the best.</span>
          </h1>

          <p className="text-muted-foreground text-lg md:text-xl mb-8 max-w-2xl mx-auto">
            Every salon on BeautiPick is rated 4.5+ stars with 100+ verified reviews.
            We curated the best — you just explore and choose.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mb-6">
            <div className="flex gap-2 max-w-xl mx-auto">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder={categoryFilter
                    ? `Search in ${categoryFilter}...`
                    : "Search salons, services, or areas..."}
                  className="pl-12 h-14 text-base rounded-xl"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button type="submit" size="lg" className="h-14 px-8 rounded-xl">
                Search
              </Button>
            </div>
          </form>

          {/* Category Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {categoryPills.map((pill) => {
              const isSelected = categoryFilter === pill.value
              const Icon = pill.icon
              return (
                <Button
                  key={pill.value}
                  variant={isSelected ? 'default' : 'outline'}
                  size="sm"
                  className={`gap-2 rounded-full transition-all ${
                    isSelected
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'bg-background hover:bg-primary/10'
                  }`}
                  onClick={() => handleCategoryClick(pill.value)}
                >
                  <Icon className="h-4 w-4" />
                  {pill.name}
                  {isSelected && (
                    <X
                      className="h-3 w-3 ml-1 hover:scale-110"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleClearCategory()
                      }}
                    />
                  )}
                </Button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
