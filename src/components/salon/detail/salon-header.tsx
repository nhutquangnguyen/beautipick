import { Salon } from '@/types/database'
import { Badge } from '@/components/ui/badge'
import { Star, MapPin, Phone, Globe, Mail, CheckCircle, ExternalLink } from 'lucide-react'
import Link from 'next/link'

interface SalonHeaderProps {
  salon: Salon
}

export function SalonHeader({ salon }: SalonHeaderProps) {
  const priceRangeSymbol = '$'.repeat(salon.price_range)

  // Build address string
  const addressParts = [salon.address]
  if (salon.district) addressParts.push(salon.district)
  if (salon.city) addressParts.push(salon.city)
  if (salon.country) addressParts.push(salon.country)
  const fullAddress = addressParts.join(', ')

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-bold">{salon.name}</h1>
            {salon.verified && (
              <Badge variant="secondary" className="gap-1">
                <CheckCircle className="h-3 w-3" />
                Verified
              </Badge>
            )}
            {salon.featured && (
              <Badge className="bg-primary">Featured</Badge>
            )}
          </div>

          {salon.category_name && (
            <p className="text-muted-foreground mt-1">{salon.category_name}</p>
          )}

          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-1">
              <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold text-lg">{salon.rating.toFixed(1)}</span>
              <span className="text-muted-foreground">
                ({salon.review_count} reviews)
              </span>
            </div>
            <span className="text-muted-foreground">{priceRangeSymbol}</span>
          </div>
        </div>
      </div>

      {salon.description && (
        <p className="text-muted-foreground">{salon.description}</p>
      )}

      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <MapPin className="h-4 w-4 flex-shrink-0" />
          <span>{fullAddress}</span>
        </div>

        {salon.phone && (
          <Link
            href={`tel:${salon.phone}`}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Phone className="h-4 w-4 flex-shrink-0" />
            <span>{salon.phone}</span>
          </Link>
        )}

        {salon.email && (
          <Link
            href={`mailto:${salon.email}`}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Mail className="h-4 w-4 flex-shrink-0" />
            <span>{salon.email}</span>
          </Link>
        )}

        {salon.website && (
          <Link
            href={salon.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Globe className="h-4 w-4 flex-shrink-0" />
            <span>Website</span>
          </Link>
        )}

        {salon.google_maps_url && (
          <a
            href={salon.google_maps_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ExternalLink className="h-4 w-4 flex-shrink-0" />
            <span>View on Google Maps</span>
          </a>
        )}
      </div>
    </div>
  )
}
