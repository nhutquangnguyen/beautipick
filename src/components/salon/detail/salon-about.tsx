import { Salon, OpeningHour } from '@/types/database'
import { MapPin, Clock, ExternalLink } from 'lucide-react'

interface SalonAboutProps {
  salon: Salon
  openingHours: OpeningHour[]
  amenities: { id: string; name: string; icon: string | null }[]
}

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function SalonAbout({ salon, openingHours, amenities }: SalonAboutProps) {
  const formatTime = (time: string | null) => {
    if (!time) return ''
    const [hours, minutes] = time.split(':')
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour % 12 || 12
    return `${displayHour}:${minutes} ${ampm}`
  }

  // Build full address
  const addressParts = [salon.address]
  if (salon.city) addressParts.push(salon.city)
  if (salon.postal_code) addressParts.push(salon.postal_code)
  if (salon.country) addressParts.push(salon.country)
  const fullAddress = addressParts.join(', ')

  return (
    <div className="space-y-8">
      {/* About Section */}
      <div>
        <h2 className="text-2xl font-bold mb-4">About</h2>
        {salon.description ? (
          <p className="text-muted-foreground leading-relaxed">{salon.description}</p>
        ) : (
          <p className="text-muted-foreground">No description available.</p>
        )}
      </div>

      {/* Map Section */}
      {salon.latitude && salon.longitude && (
        <div>
          <div className="relative h-64 md:h-80 bg-muted rounded-lg overflow-hidden">
            <iframe
              src={`https://maps.google.com/maps?q=${salon.latitude},${salon.longitude}&z=15&output=embed`}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0"
            />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{fullAddress}</p>
            {salon.google_maps_url && (
              <a
                href={salon.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline flex items-center gap-1"
              >
                Get directions
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Opening Hours */}
      {openingHours.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Opening Hours
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {openingHours.map((hours) => (
              <div
                key={hours.id}
                className="bg-muted/50 rounded-lg p-3 text-center"
              >
                <div className="font-medium text-sm">{dayNames[hours.day_of_week]}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {hours.is_closed
                    ? 'Closed'
                    : hours.is_24_hours
                    ? '24 Hours'
                    : `${formatTime(hours.open_time)} - ${formatTime(hours.close_time)}`}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Amenities */}
      {amenities.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">Amenities</h3>
          <div className="flex flex-wrap gap-2">
            {amenities.map((amenity) => (
              <span
                key={amenity.id}
                className="bg-muted px-3 py-1.5 rounded-full text-sm"
              >
                {amenity.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Contact Info */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Contact</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
            <span>{fullAddress}</span>
          </div>
          {salon.phone && (
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Phone:</span>
              <a href={`tel:${salon.phone}`} className="hover:text-primary">
                {salon.phone}
              </a>
            </div>
          )}
          {salon.email && (
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Email:</span>
              <a href={`mailto:${salon.email}`} className="hover:text-primary">
                {salon.email}
              </a>
            </div>
          )}
          {salon.website && (
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Website:</span>
              <a
                href={salon.website}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary"
              >
                Visit website
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
