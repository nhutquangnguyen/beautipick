import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { SalonHeader } from '@/components/salon/detail/salon-header'
import { SalonGallery } from '@/components/salon/detail/salon-gallery'
import { SalonReviews } from '@/components/salon/detail/salon-reviews'
import { SalonInfo } from '@/components/salon/detail/salon-info'
import { SimilarSalons } from '@/components/salon/detail/similar-salons'
import type { Salon, SalonImage, OpeningHour, Review } from '@/types/database'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: salon } = await supabase
    .from('salons')
    .select('name, description')
    .eq('slug', slug)
    .single()

  if (!salon) {
    return { title: 'Salon Not Found' }
  }

  const salonData = salon as { name: string; description: string | null }

  return {
    title: `${salonData.name} | BeautiPick`,
    description: salonData.description || `Book appointments at ${salonData.name}`,
  }
}

export default async function SalonDetailPage({ params }: PageProps) {
  const { slug } = await params
  const supabase = await createClient()

  // Fetch salon with all related data
  const { data: salonData, error } = await supabase
    .from('salons')
    .select('*')
    .eq('slug', slug)
    .single()

  if (error || !salonData) {
    notFound()
  }

  const salon = salonData as Salon

  // Fetch related data in parallel
  const [
    { data: imagesData },
    { data: hoursData },
    { data: reviewsData },
    { data: amenityLinks },
  ] = await Promise.all([
    supabase.from('salon_images').select('*').eq('salon_id', salon.id).order('order'),
    supabase.from('opening_hours').select('*').eq('salon_id', salon.id).order('day_of_week'),
    supabase.from('reviews').select('*').eq('salon_id', salon.id).order('created_at', { ascending: false }).limit(10),
    supabase.from('salon_amenities').select('amenity_id, amenities(*)').eq('salon_id', salon.id),
  ])

  const images = (imagesData || []) as SalonImage[]
  const openingHours = (hoursData || []) as OpeningHour[]
  const reviews = (reviewsData || []) as Review[]
  const amenities = ((amenityLinks || []) as Array<{ amenities: { id: string; name: string; icon: string | null } }>).map((link) => link.amenities)

  return (
    <div className="min-h-screen bg-background">
      {/* Gallery */}
      <SalonGallery
        images={images}
        salonName={salon.name}
        coverImage={salon.cover_image}
      />

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header with name, rating, address */}
            <SalonHeader salon={salon} />

            {/* Reviews Section */}
            <SalonReviews
              reviews={reviews}
              totalCount={salon.review_count}
              averageRating={salon.rating}
            />

            {/* Similar Salons */}
            <SimilarSalons
              currentSalonId={salon.id}
              categoryId={salon.category_id}
              categoryName={salon.category_name}
            />
          </div>

          {/* Sidebar with info */}
          <div className="lg:col-span-1">
            <SalonInfo
              salon={salon}
              openingHours={openingHours}
              amenities={amenities}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
