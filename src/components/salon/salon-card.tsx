import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Star, MapPin, ShieldCheck } from 'lucide-react'
import { Salon } from '@/types/database'

interface SalonCardProps {
  salon: Salon
  compact?: boolean
}

export function SalonCard({ salon, compact = false }: SalonCardProps) {
  const priceRangeSymbol = '$'.repeat(salon.price_range)
  const isHighRated = salon.rating >= 4.8

  if (compact) {
    return (
      <Link href={`/salon/${salon.slug}`} className="group">
        <div className="relative aspect-square overflow-hidden rounded-lg">
          {salon.cover_image ? (
            <Image
              src={salon.cover_image}
              alt={salon.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 50vw, 25vw"
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <span className="text-muted-foreground text-sm">No image</span>
            </div>
          )}
          {/* Verified Badge */}
          {salon.verified && (
            <div className="absolute top-2 left-2 bg-primary text-primary-foreground p-1 rounded-full">
              <ShieldCheck className="h-3 w-3" />
            </div>
          )}
        </div>
        <div className="mt-2">
          <div className="flex items-start justify-between gap-1">
            <h3 className="font-medium text-sm line-clamp-1 group-hover:text-primary transition-colors">
              {salon.name}
            </h3>
            <div className={`flex items-center gap-1 text-xs flex-shrink-0 ${isHighRated ? 'text-primary font-medium' : ''}`}>
              <Star className={`h-3 w-3 ${isHighRated ? 'fill-primary text-primary' : 'fill-yellow-400 text-yellow-400'}`} />
              <span>{salon.rating.toFixed(1)}</span>
              <span className="text-muted-foreground">({salon.review_count})</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
            {salon.city || salon.district || salon.address}
          </p>
          {salon.category_name && (
            <p className="text-xs text-muted-foreground">{salon.category_name}</p>
          )}
        </div>
      </Link>
    )
  }

  return (
    <Link href={`/salon/${salon.slug}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 group">
        <div className="relative aspect-[4/3] overflow-hidden">
          {salon.cover_image ? (
            <Image
              src={salon.cover_image}
              alt={salon.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <span className="text-muted-foreground">No image</span>
            </div>
          )}
          {/* Top Left Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1">
            {salon.verified && (
              <Badge className="bg-primary gap-1">
                <ShieldCheck className="h-3 w-3" />
                Verified
              </Badge>
            )}
            {salon.featured && !salon.verified && (
              <Badge className="bg-primary">Featured</Badge>
            )}
          </div>
          {/* High Rating Badge */}
          {isHighRated && (
            <Badge className="absolute top-3 right-3 bg-background/90 text-foreground backdrop-blur-sm">
              Top Rated
            </Badge>
          )}
        </div>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
              {salon.name}
            </h3>
            <span className="text-sm text-muted-foreground whitespace-nowrap">
              {priceRangeSymbol}
            </span>
          </div>

          <div className="flex items-center gap-1 mt-1">
            <Star className={`h-4 w-4 ${isHighRated ? 'fill-primary text-primary' : 'fill-yellow-400 text-yellow-400'}`} />
            <span className={`font-medium ${isHighRated ? 'text-primary' : ''}`}>{salon.rating.toFixed(1)}</span>
            <span className="text-muted-foreground text-sm">
              ({salon.review_count} reviews)
            </span>
          </div>

          {salon.category_name && (
            <Badge variant="secondary" className="mt-2 text-xs">
              {salon.category_name}
            </Badge>
          )}

          <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 flex-shrink-0" />
            <span className="line-clamp-1">
              {salon.address}
              {salon.city && `, ${salon.city}`}
            </span>
          </div>

          {salon.description && (
            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
              {salon.description}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
