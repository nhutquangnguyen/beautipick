'use client'

import { useState } from 'react'
import { Service, ServiceCategory } from '@/types/database'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Clock, ChevronDown, ChevronUp } from 'lucide-react'

interface SalonServicesProps {
  services: Service[]
  categories: ServiceCategory[]
}

export function SalonServices({ services, categories }: SalonServicesProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(categories.map((c) => c.id))
  )

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev)
      if (next.has(categoryId)) {
        next.delete(categoryId)
      } else {
        next.add(categoryId)
      }
      return next
    })
  }

  // Group services by category
  const servicesByCategory = new Map<string | null, Service[]>()

  // First, add uncategorized services
  const uncategorized = services.filter((s) => !s.category_id)
  if (uncategorized.length > 0) {
    servicesByCategory.set(null, uncategorized)
  }

  // Then add services by category
  categories.forEach((category) => {
    const categoryServices = services.filter((s) => s.category_id === category.id)
    if (categoryServices.length > 0) {
      servicesByCategory.set(category.id, categoryServices)
    }
  })

  const formatPrice = (priceFrom: number | null, priceTo: number | null) => {
    if (!priceFrom) return 'Price on request'
    if (priceTo && priceTo !== priceFrom) {
      return `$${priceFrom.toFixed(0)} - $${priceTo.toFixed(0)}`
    }
    return `$${priceFrom.toFixed(0)}`
  }

  const formatDuration = (minutes: number) => {
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60)
      const mins = minutes % 60
      return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`
    }
    return `${minutes}min`
  }

  if (services.length === 0) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No services available at this time.
      </p>
    )
  }

  // Featured services
  const featuredServices = services.filter((s) => s.featured)

  return (
    <div className="space-y-6">
      {/* Featured Services */}
      {featuredServices.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            Featured Services
            <Badge variant="secondary" className="text-xs">Popular</Badge>
          </h3>
          <div className="space-y-2">
            {featuredServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                formatPrice={formatPrice}
                formatDuration={formatDuration}
                featured
              />
            ))}
          </div>
        </div>
      )}

      {/* Services by Category */}
      {Array.from(servicesByCategory.entries()).map(([categoryId, categoryServices]) => {
        const category = categories.find((c) => c.id === categoryId)
        const isExpanded = categoryId ? expandedCategories.has(categoryId) : true

        return (
          <div key={categoryId || 'uncategorized'} className="space-y-3">
            <Button
              variant="ghost"
              className="w-full justify-between p-0 h-auto hover:bg-transparent"
              onClick={() => categoryId && toggleCategory(categoryId)}
              disabled={!categoryId}
            >
              <h3 className="text-lg font-semibold">
                {category?.name || 'Other Services'}
              </h3>
              {categoryId && (
                isExpanded ? (
                  <ChevronUp className="h-5 w-5" />
                ) : (
                  <ChevronDown className="h-5 w-5" />
                )
              )}
            </Button>

            {isExpanded && (
              <div className="space-y-2">
                {categoryServices
                  .filter((s) => !s.featured)
                  .map((service) => (
                    <ServiceCard
                      key={service.id}
                      service={service}
                      formatPrice={formatPrice}
                      formatDuration={formatDuration}
                    />
                  ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

interface ServiceCardProps {
  service: Service
  formatPrice: (priceFrom: number | null, priceTo: number | null) => string
  formatDuration: (minutes: number) => string
  featured?: boolean
}

function ServiceCard({
  service,
  formatPrice,
  formatDuration,
  featured,
}: ServiceCardProps) {
  return (
    <Card className={featured ? 'border-primary/50 bg-primary/5' : ''}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="font-medium">{service.name}</h4>
              {featured && (
                <Badge variant="secondary" className="text-xs">Popular</Badge>
              )}
            </div>
            {service.description && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {service.description}
              </p>
            )}
            {service.duration_minutes && (
              <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{formatDuration(service.duration_minutes)}</span>
              </div>
            )}
          </div>
          <div className="text-right flex-shrink-0">
            <span className="font-semibold text-lg">
              {formatPrice(service.price_from, service.price_to)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
