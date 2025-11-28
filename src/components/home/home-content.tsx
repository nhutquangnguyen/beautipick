'use client'

import { Suspense, useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { HeroSection } from '@/components/home/hero-section'
import { NearbySalons } from '@/components/home/nearby-salons'
import { Loader2 } from 'lucide-react'

function HomeContentInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const urlCategory = searchParams.get('category')
  const [categoryFilter, setCategoryFilter] = useState<string | null>(urlCategory)

  // Sync state with URL when URL changes
  useEffect(() => {
    setCategoryFilter(urlCategory)
  }, [urlCategory])

  const handleCategoryChange = (category: string | null) => {
    setCategoryFilter(category)

    // Update URL without full navigation for better UX
    const params = new URLSearchParams(searchParams.toString())
    if (category) {
      params.set('category', category)
    } else {
      params.delete('category')
    }
    const queryString = params.toString()
    router.push(queryString ? `/?${queryString}` : '/', { scroll: false })
  }

  return (
    <>
      <HeroSection
        categoryFilter={categoryFilter}
        onCategoryChange={handleCategoryChange}
      />
      <NearbySalons categoryFilter={categoryFilter} />
    </>
  )
}

function HomeContentFallback() {
  return (
    <>
      <HeroSection />
      <section className="py-10">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <span className="ml-2 text-sm text-muted-foreground">Loading...</span>
          </div>
        </div>
      </section>
    </>
  )
}

export function HomeContent() {
  return (
    <Suspense fallback={<HomeContentFallback />}>
      <HomeContentInner />
    </Suspense>
  )
}
