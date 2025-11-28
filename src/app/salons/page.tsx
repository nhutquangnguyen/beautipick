import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { SalonCard } from '@/components/salon/salon-card'
import { SalonFilters } from '@/components/salon/salon-filters'
import { SalonSearchHeader } from '@/components/salon/salon-search-header'
import { Skeleton } from '@/components/ui/skeleton'
import type { Salon } from '@/types/database'

interface SearchParams {
  q?: string
  location?: string
  category?: string
  rating?: string
  price?: string
  featured?: string
}

function SearchHeaderWrapper() {
  return (
    <Suspense fallback={<SearchHeaderSkeleton />}>
      <SalonSearchHeader />
    </Suspense>
  )
}

function SearchHeaderSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Skeleton className="h-11 flex-1" />
        <Skeleton className="h-11 w-24" />
      </div>
    </div>
  )
}

function FiltersWrapper() {
  return (
    <Suspense fallback={<FiltersSkeleton />}>
      <SalonFilters />
    </Suspense>
  )
}

function FiltersSkeleton() {
  return (
    <div className="border rounded-lg p-4 space-y-4">
      <Skeleton className="h-6 w-20" />
      <div className="space-y-3">
        <Skeleton className="h-4 w-16" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-8 w-12" />
        </div>
      </div>
    </div>
  )
}

export default async function SalonsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Page Header with Search */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1">
          {params.q
            ? `Results for "${params.q}"`
            : params.category
            ? `Browse ${params.category}s`
            : 'Browse Salons'}
        </h1>
        <p className="text-muted-foreground mb-4">
          {params.location ? `in ${params.location}` : 'Find the perfect salon near you'}
        </p>

        {/* Search Bar & Active Filters */}
        <SearchHeaderWrapper />
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className="lg:w-64 flex-shrink-0">
          <FiltersWrapper />
        </aside>

        {/* Salon Grid */}
        <div className="flex-1">
          <Suspense fallback={<SalonGridSkeleton />}>
            <SalonGrid searchParams={params} />
          </Suspense>
        </div>
      </div>
    </div>
  )
}

// Helper function to remove Vietnamese diacritics for search
function removeVietnameseDiacritics(str: string): string {
  const diacriticsMap: Record<string, string> = {
    'à': 'a', 'á': 'a', 'ả': 'a', 'ã': 'a', 'ạ': 'a',
    'ă': 'a', 'ằ': 'a', 'ắ': 'a', 'ẳ': 'a', 'ẵ': 'a', 'ặ': 'a',
    'â': 'a', 'ầ': 'a', 'ấ': 'a', 'ẩ': 'a', 'ẫ': 'a', 'ậ': 'a',
    'è': 'e', 'é': 'e', 'ẻ': 'e', 'ẽ': 'e', 'ẹ': 'e',
    'ê': 'e', 'ề': 'e', 'ế': 'e', 'ể': 'e', 'ễ': 'e', 'ệ': 'e',
    'ì': 'i', 'í': 'i', 'ỉ': 'i', 'ĩ': 'i', 'ị': 'i',
    'ò': 'o', 'ó': 'o', 'ỏ': 'o', 'õ': 'o', 'ọ': 'o',
    'ô': 'o', 'ồ': 'o', 'ố': 'o', 'ổ': 'o', 'ỗ': 'o', 'ộ': 'o',
    'ơ': 'o', 'ờ': 'o', 'ớ': 'o', 'ở': 'o', 'ỡ': 'o', 'ợ': 'o',
    'ù': 'u', 'ú': 'u', 'ủ': 'u', 'ũ': 'u', 'ụ': 'u',
    'ư': 'u', 'ừ': 'u', 'ứ': 'u', 'ử': 'u', 'ữ': 'u', 'ự': 'u',
    'ỳ': 'y', 'ý': 'y', 'ỷ': 'y', 'ỹ': 'y', 'ỵ': 'y',
    'đ': 'd',
    'À': 'A', 'Á': 'A', 'Ả': 'A', 'Ã': 'A', 'Ạ': 'A',
    'Ă': 'A', 'Ằ': 'A', 'Ắ': 'A', 'Ẳ': 'A', 'Ẵ': 'A', 'Ặ': 'A',
    'Â': 'A', 'Ầ': 'A', 'Ấ': 'A', 'Ẩ': 'A', 'Ẫ': 'A', 'Ậ': 'A',
    'È': 'E', 'É': 'E', 'Ẻ': 'E', 'Ẽ': 'E', 'Ẹ': 'E',
    'Ê': 'E', 'Ề': 'E', 'Ế': 'E', 'Ể': 'E', 'Ễ': 'E', 'Ệ': 'E',
    'Ì': 'I', 'Í': 'I', 'Ỉ': 'I', 'Ĩ': 'I', 'Ị': 'I',
    'Ò': 'O', 'Ó': 'O', 'Ỏ': 'O', 'Õ': 'O', 'Ọ': 'O',
    'Ô': 'O', 'Ồ': 'O', 'Ố': 'O', 'Ổ': 'O', 'Ỗ': 'O', 'Ộ': 'O',
    'Ơ': 'O', 'Ờ': 'O', 'Ớ': 'O', 'Ở': 'O', 'Ỡ': 'O', 'Ợ': 'O',
    'Ù': 'U', 'Ú': 'U', 'Ủ': 'U', 'Ũ': 'U', 'Ụ': 'U',
    'Ư': 'U', 'Ừ': 'U', 'Ứ': 'U', 'Ử': 'U', 'Ữ': 'U', 'Ự': 'U',
    'Ỳ': 'Y', 'Ý': 'Y', 'Ỷ': 'Y', 'Ỹ': 'Y', 'Ỵ': 'Y',
    'Đ': 'D'
  }
  return str.split('').map(char => diacriticsMap[char] || char).join('')
}

// Get search variations (original + without diacritics)
function getSearchVariations(term: string): string[] {
  const normalized = removeVietnameseDiacritics(term)
  if (normalized.toLowerCase() === term.toLowerCase()) {
    return [term]
  }
  return [term, normalized]
}

async function SalonGrid({ searchParams }: { searchParams: SearchParams }) {
  const supabase = await createClient()

  let salons: Salon[] = []

  // Apply semantic search - search across multiple fields with word splitting
  if (searchParams.q) {
    const searchTerms = searchParams.q.trim().toLowerCase().split(/\s+/)

    // Build search conditions for each word across multiple fields
    // Include both original term and diacritics-removed version for Vietnamese support
    const searchConditions = searchTerms.flatMap(term => {
      const variations = getSearchVariations(term)
      return variations.flatMap(variant => [
        `name.ilike.%${variant}%`,
        `description.ilike.%${variant}%`,
        `address.ilike.%${variant}%`,
        `city.ilike.%${variant}%`,
        `district.ilike.%${variant}%`,
        `category_name.ilike.%${variant}%`
      ])
    })

    // First, search in salons table
    const { data: salonResults, error: salonError } = await supabase
      .from('salons')
      .select('*')
      .or(searchConditions.join(','))
      .order('rating', { ascending: false })

    if (salonError) {
      console.error('Error fetching salons:', salonError)
      return <p className="text-muted-foreground">Failed to load salons. Please try again.</p>
    }

    // Also search in services table to find salons with matching services
    const serviceSearchConditions = searchTerms.flatMap(term => {
      const variations = getSearchVariations(term)
      return variations.flatMap(variant => [
        `name.ilike.%${variant}%`,
        `description.ilike.%${variant}%`
      ])
    })

    const { data: serviceResults } = await supabase
      .from('services')
      .select('salon_id')
      .or(serviceSearchConditions.join(','))

    // Get unique salon IDs from service matches
    type ServiceResult = { salon_id: string }
    const serviceSalonIds = [...new Set(((serviceResults || []) as ServiceResult[]).map(s => s.salon_id))]

    // Fetch salons that match via services (if not already in results)
    const salonResultsList = (salonResults || []) as Salon[]
    const existingSalonIds = new Set(salonResultsList.map(s => s.id))
    const additionalSalonIds = serviceSalonIds.filter(id => !existingSalonIds.has(id))

    if (additionalSalonIds.length > 0) {
      const { data: additionalSalons } = await supabase
        .from('salons')
        .select('*')
        .in('id', additionalSalonIds)
        .order('rating', { ascending: false })

      salons = [...salonResultsList, ...((additionalSalons || []) as Salon[])]
    } else {
      salons = salonResultsList
    }

    // Apply filters to the results
    if (searchParams.category) {
      salons = salons.filter(s => s.category_name === searchParams.category)
    }
    if (searchParams.rating) {
      const minRating = parseFloat(searchParams.rating)
      salons = salons.filter(s => s.rating >= minRating)
    }
    if (searchParams.price) {
      const priceRange = parseInt(searchParams.price)
      salons = salons.filter(s => s.price_range === priceRange)
    }
    if (searchParams.featured === 'true') {
      salons = salons.filter(s => s.featured)
    }

    // Sort combined results by rating
    salons.sort((a, b) => b.rating - a.rating)
  } else {
    // No search query - just apply filters
    let query = supabase.from('salons').select('*')

    if (searchParams.location) {
      const locationTerms = searchParams.location.trim().toLowerCase().split(/\s+/)
      const locationConditions = locationTerms.flatMap(term => [
        `city.ilike.%${term}%`,
        `address.ilike.%${term}%`,
        `district.ilike.%${term}%`
      ])
      query = query.or(locationConditions.join(','))
    }

    if (searchParams.category) {
      query = query.eq('category_name', searchParams.category)
    }

    if (searchParams.rating) {
      query = query.gte('rating', parseFloat(searchParams.rating))
    }

    if (searchParams.price) {
      query = query.eq('price_range', parseInt(searchParams.price))
    }

    if (searchParams.featured === 'true') {
      query = query.eq('featured', true)
    }

    const { data: salonsData, error } = await query.order('rating', { ascending: false })

    if (error) {
      console.error('Error fetching salons:', error)
      return <p className="text-muted-foreground">Failed to load salons. Please try again.</p>
    }

    salons = (salonsData || []) as Salon[]
  }

  if (salons.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-lg text-muted-foreground">No salons found matching your criteria.</p>
        <p className="text-sm text-muted-foreground mt-2">Try adjusting your filters or search terms.</p>
      </div>
    )
  }

  return (
    <>
      <p className="text-sm text-muted-foreground mb-4">
        {salons.length} {salons.length === 1 ? 'salon' : 'salons'} found
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {salons.map((salon) => (
          <SalonCard key={salon.id} salon={salon} />
        ))}
      </div>
    </>
  )
}

function SalonGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="space-y-4">
          <Skeleton className="aspect-[4/3] w-full rounded-lg" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  )
}
