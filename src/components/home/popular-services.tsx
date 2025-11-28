import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { ChevronRight, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PopularService {
  name: string
  count: number
  minPrice: number | null
  maxPrice: number | null
}

interface ServiceData {
  name: string
  price_from: number | null
  price_to: number | null
}

export async function PopularServices() {
  const supabase = await createClient()

  // Fetch most common services with price ranges
  const { data: servicesData } = await supabase
    .from('services')
    .select('name, price_from, price_to')
    .not('price_from', 'is', null)

  if (!servicesData || servicesData.length === 0) {
    return null
  }

  const services = servicesData as ServiceData[]

  // Aggregate services by name (case-insensitive)
  const serviceMap = new Map<string, { count: number; minPrice: number; maxPrice: number }>()

  services.forEach((service) => {
    const normalizedName = service.name.toLowerCase().trim()
    const existing = serviceMap.get(normalizedName)

    if (existing) {
      existing.count++
      if (service.price_from && service.price_from < existing.minPrice) {
        existing.minPrice = service.price_from
      }
      if (service.price_to && service.price_to > existing.maxPrice) {
        existing.maxPrice = service.price_to
      } else if (service.price_from && service.price_from > existing.maxPrice) {
        existing.maxPrice = service.price_from
      }
    } else {
      serviceMap.set(normalizedName, {
        count: 1,
        minPrice: service.price_from || 0,
        maxPrice: service.price_to || service.price_from || 0,
      })
    }
  })

  // Get top 6 most popular services
  const popularServices: PopularService[] = Array.from(serviceMap.entries())
    .map(([name, data]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      count: data.count,
      minPrice: data.minPrice,
      maxPrice: data.maxPrice,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)

  if (popularServices.length === 0) {
    return null
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(price)
  }

  return (
    <section className="py-10 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold">Popular services</h2>
          </div>
          <Link href="/salons">
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              Browse all <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {popularServices.map((service) => (
            <Link
              key={service.name}
              href={`/salons?q=${encodeURIComponent(service.name)}`}
              className="group"
            >
              <div className="bg-background rounded-xl p-4 border hover:border-primary/50 hover:shadow-sm transition-all">
                <h3 className="font-medium text-sm line-clamp-1 group-hover:text-primary transition-colors">
                  {service.name}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {service.count} {service.count === 1 ? 'salon' : 'salons'}
                </p>
                {service.minPrice && service.minPrice > 0 && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    From {formatPrice(service.minPrice)}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
