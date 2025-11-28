import { createClient } from '@/lib/supabase/server'
import { SalonCard } from '@/components/salon/salon-card'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ChevronRight, Star } from 'lucide-react'
import type { Salon } from '@/types/database'

export async function FeaturedSalons() {
  const supabase = await createClient()

  const { data: salonsData, error } = await supabase
    .from('salons')
    .select('*')
    .order('rating', { ascending: false })
    .order('review_count', { ascending: false })
    .limit(6)

  if (error) {
    console.error('Error fetching top rated salons:', error)
    return null
  }

  const salons = (salonsData || []) as Salon[]

  if (salons.length === 0) {
    return null
  }

  return (
    <section className="py-10 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 text-primary fill-primary" />
            <h2 className="text-xl font-bold">Top rated</h2>
          </div>
          <Link href="/salons?sort=rating">
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              See all <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>

        {/* Salon Grid - 6 per row */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {salons.map((salon) => (
            <div key={salon.id} className="relative">
              <SalonCard salon={salon} compact />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
