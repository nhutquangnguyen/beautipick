'use client'

import { Salon, OpeningHour } from '@/types/database'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  Wifi,
  Car,
  Snowflake,
  CreditCard,
  Accessibility,
  Coffee,
  Navigation,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface SalonInfoProps {
  salon: Salon
  openingHours: OpeningHour[]
  amenities: { id: string; name: string; icon: string | null }[]
}

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const amenityIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  wifi: Wifi,
  car: Car,
  snowflake: Snowflake,
  'credit-card': CreditCard,
  accessibility: Accessibility,
  coffee: Coffee,
}

export function SalonInfo({ salon, openingHours, amenities }: SalonInfoProps) {
  const today = new Date().getDay()

  const formatTime = (time: string | null) => {
    if (!time) return ''
    const [hours, minutes] = time.split(':')
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour % 12 || 12
    return `${displayHour}:${minutes} ${ampm}`
  }

  const isOpenNow = () => {
    const todayHours = openingHours.find((h) => h.day_of_week === today)
    if (!todayHours || todayHours.is_closed || !todayHours.open_time || !todayHours.close_time) {
      return false
    }

    const now = new Date()
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`

    return currentTime >= todayHours.open_time && currentTime <= todayHours.close_time
  }

  const openNow = isOpenNow()

  return (
    <div className="space-y-6 lg:sticky lg:top-24">
      {/* Opening Hours */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Opening Hours
            </CardTitle>
            <Badge variant={openNow ? 'default' : 'secondary'}>
              {openNow ? 'Open Now' : 'Closed'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {openingHours.length > 0 ? (
            openingHours.map((hours) => (
              <div
                key={hours.id}
                className={`flex justify-between text-sm ${
                  hours.day_of_week === today ? 'font-semibold' : ''
                }`}
              >
                <span className={hours.day_of_week === today ? 'text-primary' : ''}>
                  {dayNames[hours.day_of_week]}
                </span>
                <span className={hours.is_closed ? 'text-muted-foreground' : ''}>
                  {hours.is_closed
                    ? 'Closed'
                    : `${formatTime(hours.open_time)} - ${formatTime(hours.close_time)}`}
                </span>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">Hours not available</p>
          )}
        </CardContent>
      </Card>

      {/* Contact & Location */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Location & Contact
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm">{salon.address}</p>
            <p className="text-sm text-muted-foreground">
              {salon.city}
              {salon.postal_code && `, ${salon.postal_code}`}
            </p>
            <p className="text-sm text-muted-foreground">{salon.country}</p>
          </div>

          {/* Map */}
          {salon.latitude && salon.longitude && (
            <div className="relative h-40 bg-muted rounded-lg overflow-hidden">
              <iframe
                src={`https://maps.google.com/maps?q=${salon.latitude},${salon.longitude}&z=15&output=embed`}
                width="100%"
                height="100%"
                style={{ border: 0, pointerEvents: 'none' }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0"
              />
              {salon.google_maps_url && (
                <a
                  href={salon.google_maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute top-2 left-2 bg-background/90 backdrop-blur-sm px-2.5 py-1 rounded text-xs font-medium text-primary hover:bg-background transition-colors"
                >
                  View larger map
                </a>
              )}
            </div>
          )}

          {/* Get Directions Button */}
          {salon.latitude && salon.longitude && (
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${salon.latitude},${salon.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" className="w-full gap-2">
                <Navigation className="h-4 w-4" />
                Get Directions
              </Button>
            </a>
          )}

          <Separator />

          <div className="space-y-3">
            {salon.phone && (
              <Link
                href={`tel:${salon.phone}`}
                className="flex items-center gap-3 text-sm hover:text-primary transition-colors"
              >
                <Phone className="h-4 w-4 text-muted-foreground" />
                {salon.phone}
              </Link>
            )}

            {salon.email && (
              <Link
                href={`mailto:${salon.email}`}
                className="flex items-center gap-3 text-sm hover:text-primary transition-colors"
              >
                <Mail className="h-4 w-4 text-muted-foreground" />
                {salon.email}
              </Link>
            )}

            {salon.website && (
              <Link
                href={salon.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm hover:text-primary transition-colors"
              >
                <Globe className="h-4 w-4 text-muted-foreground" />
                Visit Website
              </Link>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Amenities */}
      {amenities.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Amenities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {amenities.map((amenity) => {
                const IconComponent = amenity.icon
                  ? amenityIcons[amenity.icon]
                  : null

                return (
                  <Badge key={amenity.id} variant="outline" className="gap-1.5 py-1.5">
                    {IconComponent && <IconComponent className="h-3.5 w-3.5" />}
                    {amenity.name}
                  </Badge>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
