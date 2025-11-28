import { createClient } from '@/lib/supabase/server'
import { Store, Star, MessageSquare, ShieldCheck } from 'lucide-react'

export async function StatsBar() {
  const supabase = await createClient()

  // Fetch quality stats
  const [salonsResult, reviewsResult, avgRatingResult] = await Promise.all([
    supabase.from('salons').select('id', { count: 'exact', head: true }),
    supabase.from('reviews').select('id', { count: 'exact', head: true }),
    supabase.from('salons').select('rating').gte('rating', 0),
  ])

  const salonCount = salonsResult.count || 0
  const reviewCount = reviewsResult.count || 0

  // Calculate average rating
  const ratings = (avgRatingResult.data || []) as { rating: number }[]
  const avgRating = ratings.length > 0
    ? ratings.reduce((sum, s) => sum + (s.rating || 0), 0) / ratings.length
    : 0

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k+`
    }
    return `${num}+`
  }

  const stats = [
    {
      icon: ShieldCheck,
      value: '4.5+',
      label: 'min rating',
      highlight: true
    },
    {
      icon: Star,
      value: avgRating.toFixed(1),
      label: 'avg rating'
    },
    {
      icon: Store,
      value: formatNumber(salonCount),
      label: 'salons'
    },
    {
      icon: MessageSquare,
      value: formatNumber(reviewCount),
      label: 'reviews'
    },
  ]

  return (
    <div className="border-y bg-muted/30">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 md:gap-x-10 text-sm">
          {stats.map((stat, index) => (
            <div
              key={index}
              className={`flex items-center gap-1.5 ${
                stat.highlight
                  ? 'text-primary font-medium'
                  : 'text-muted-foreground'
              }`}
            >
              <stat.icon className={`h-4 w-4 ${stat.highlight ? 'text-primary' : ''}`} />
              <span className={`font-semibold ${stat.highlight ? 'text-primary' : 'text-foreground'}`}>
                {stat.value}
              </span>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
