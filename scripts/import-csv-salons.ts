import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import * as fs from 'fs'
import { parse } from 'csv-parse/sync'

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing environment variables:')
  console.error('NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✓' : '✗')
  console.error('SUPABASE_SERVICE_ROLE_KEY:', serviceRoleKey ? '✓' : '✗')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey)

// CSV file path
const CSV_FILE_PATH = '/Users/macbook/Projects/github/P/gg-map-crawler/ggmap_data_choiced.csv'

interface CsvRow {
  url: string
  name: string
  address: string
  rating: string
  total_reviews: string
  phone: string
  website: string
  category: string
  hours: string
  coordinates: string
  image_urls: string
  reviews: string
  n_days: string
}

interface ParsedReview {
  author: string
  rating: number
  time: string
  text?: string
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .slice(0, 100)
}

function parseCoordinates(coordStr: string): { latitude: number; longitude: number } | null {
  if (!coordStr) return null
  try {
    // Parse Python dict format: {'latitude': 10.123, 'longitude': 106.456}
    const cleanStr = coordStr.replace(/'/g, '"')
    const coords = JSON.parse(cleanStr)
    return {
      latitude: coords.latitude,
      longitude: coords.longitude,
    }
  } catch {
    return null
  }
}

function parseImageUrls(urlsStr: string): string[] {
  if (!urlsStr) return []
  try {
    // Parse Python list format: ['url1', 'url2']
    const cleanStr = urlsStr.replace(/'/g, '"')
    return JSON.parse(cleanStr)
  } catch {
    return []
  }
}

function parseReviews(reviewsStr: string): ParsedReview[] {
  if (!reviewsStr || reviewsStr.trim() === '' || reviewsStr === '[]') return []

  const reviews: ParsedReview[] = []

  try {
    // Method 1: Try direct JSON parse first (if already valid JSON)
    try {
      const parsed = JSON.parse(reviewsStr)
      if (Array.isArray(parsed)) return parsed
    } catch {
      // Continue to other methods
    }

    // Method 2: Extract individual review blocks and parse each one
    // Split by '}, {' pattern to get individual reviews
    const reviewBlocks = reviewsStr.split(/\},\s*\{/)

    for (const block of reviewBlocks) {
      // Extract author
      const authorMatch = block.match(/'author':\s*'([^']*)'/)
      // Extract rating
      const ratingMatch = block.match(/'rating':\s*(\d+)/)
      // Extract time
      const timeMatch = block.match(/'time':\s*'([^']*)'/)
      // Extract text - this is trickier because text can contain quotes
      // Look for 'text': ' followed by content until the next ', ' or '}
      const textMatch = block.match(/'text':\s*'((?:[^'\\]|\\.)*)'/)

      if (authorMatch || ratingMatch) {
        reviews.push({
          author: authorMatch?.[1] || 'Anonymous',
          rating: ratingMatch ? parseInt(ratingMatch[1]) : 5,
          time: timeMatch?.[1] || '',
          text: textMatch?.[1]?.replace(/\\'/g, "'") || undefined,
        })
      }
    }

    if (reviews.length > 0) return reviews

    // Method 3: More aggressive extraction using different patterns
    // Pattern to match review objects more loosely
    const loosePattern = /\{[^{}]*'author'[^{}]*\}/g
    const matches = reviewsStr.match(loosePattern)

    if (matches) {
      for (const match of matches) {
        const authorMatch = match.match(/'author':\s*'([^']*)'/)
        const ratingMatch = match.match(/'rating':\s*(\d+)/)
        const timeMatch = match.match(/'time':\s*'([^']*)'/)

        if (authorMatch || ratingMatch) {
          // Check if we already have this review (avoid duplicates)
          const author = authorMatch?.[1] || 'Anonymous'
          const rating = ratingMatch ? parseInt(ratingMatch[1]) : 5
          const time = timeMatch?.[1] || ''

          const exists = reviews.some(r => r.author === author && r.rating === rating && r.time === time)
          if (!exists) {
            reviews.push({ author, rating, time })
          }
        }
      }
    }

    return reviews
  } catch {
    return []
  }
}

function parseAddress(fullAddress: string): {
  address: string
  district: string | null
  city: string | null
  country: string | null
  postal_code: string | null
} {
  // Vietnamese address format: "street, ward, district, city, country"
  const parts = fullAddress.split(',').map(p => p.trim())

  let address = parts[0] || fullAddress
  let district: string | null = null
  let city: string | null = null
  let country: string | null = null
  let postal_code: string | null = null

  // Try to extract components
  for (const part of parts) {
    if (part.includes('Quận') || part.includes('District')) {
      district = part
    }
    if (part.includes('Thành phố') || part.includes('City')) {
      // Extract postal code if present
      const postalMatch = part.match(/\d{5,6}/)
      if (postalMatch) {
        postal_code = postalMatch[0]
        city = part.replace(postalMatch[0], '').trim().replace(/,\s*$/, '')
      } else {
        city = part
      }
    }
    if (part.includes('Vietnam') || part.includes('Việt Nam')) {
      country = 'Vietnam'
    }
  }

  // If we have multiple parts, use first two as address
  if (parts.length >= 2) {
    address = parts.slice(0, 2).join(', ')
  }

  return { address, district, city, country, postal_code }
}

function mapCategory(category: string): string {
  const categoryMap: Record<string, string> = {
    'Spa': 'Spa',
    'Hair salon': 'Hair Salon',
    'Barber shop': 'Barber Shop',
    'Nail salon': 'Nail Salon',
    'Beauty salon': 'Beauty Salon',
    'Massage therapist': 'Massage',
    'Massage spa': 'Massage',
    'Tattoo shop': 'Tattoo',
    'Waxing hair removal service': 'Waxing',
    'Eyelash salon': 'Eyelash',
    'Eyebrow bar': 'Eyebrow',
  }
  return categoryMap[category] || category || 'Other'
}

async function importSalons() {
  console.log('Reading CSV file...')

  const csvContent = fs.readFileSync(CSV_FILE_PATH, 'utf-8')

  const records: CsvRow[] = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    relax_quotes: true,
    relax_column_count: true,
  })

  console.log(`Found ${records.length} records to import\n`)

  let successCount = 0
  let errorCount = 0
  let reviewsImported = 0
  let reviewsParseFailed = 0
  const slugs = new Set<string>()

  for (let i = 0; i < records.length; i++) {
    const row = records[i]

    try {
      // Generate unique slug
      let slug = generateSlug(row.name)
      let slugSuffix = 2
      while (slugs.has(slug)) {
        slug = `${generateSlug(row.name)}-${slugSuffix}`
        slugSuffix++
      }
      slugs.add(slug)

      // Parse data
      const coords = parseCoordinates(row.coordinates)
      const imageUrls = parseImageUrls(row.image_urls)
      const reviews = parseReviews(row.reviews)
      const addressParts = parseAddress(row.address)
      const categoryName = mapCategory(row.category)

      // Prepare salon data
      const reviewCount = parseInt(row.total_reviews) || 0

      const salonData = {
        name: row.name,
        slug,
        description: null,
        category_name: categoryName,
        address: addressParts.address,
        city: addressParts.city,
        district: addressParts.district,
        country: addressParts.country || 'Vietnam',
        postal_code: addressParts.postal_code,
        latitude: coords?.latitude || null,
        longitude: coords?.longitude || null,
        phone: row.phone || null,
        website: row.website || null,
        google_maps_url: row.url || null,
        source_url: row.url || null,
        rating: parseFloat(row.rating) || 0,
        review_count: reviewCount,
        price_range: 2,
        featured: false,
        verified: false,
        cover_image: imageUrls[0] || null,
      }

      // Insert salon
      const { data: salon, error: salonError } = await supabase
        .from('salons')
        .insert(salonData)
        .select()
        .single()

      if (salonError) {
        throw new Error(`Salon insert error: ${salonError.message}`)
      }

      const salonId = salon.id

      // Insert images (limit to first 10)
      if (imageUrls.length > 0) {
        const imageData = imageUrls.slice(0, 10).map((url, index) => ({
          salon_id: salonId,
          url,
          order: index,
          is_cover: index === 0,
        }))

        await supabase.from('salon_images').insert(imageData)
      }

      // Insert reviews (limit to first 10)
      if (reviews.length > 0) {
        const reviewData = reviews.slice(0, 10).map(review => ({
          salon_id: salonId,
          user_name: review.author || 'Anonymous',
          rating: review.rating || 5,
          comment: review.text || null,
          review_time_text: review.time || '',
          source: 'google_maps',
        }))

        const { error: reviewError } = await supabase.from('reviews').insert(reviewData)
        if (reviewError) {
          console.log(`  ⚠ Review insert error: ${reviewError.message}`)
        } else {
          reviewsImported += reviewData.length
        }
      } else if (row.reviews && row.reviews.trim() !== '' && row.reviews !== '[]') {
        // Reviews exist in CSV but parsing failed
        reviewsParseFailed++
        console.log(`  ⚠ Failed to parse reviews for: ${row.name}`)
      }

      // Update review_count AFTER inserting reviews
      if (reviewCount > 0) {
        await supabase
          .from('salons')
          .update({ review_count: reviewCount })
          .eq('id', salonId)
      }

      successCount++
      const reviewInfo = reviews.length > 0 ? ` (${reviews.length} reviews)` : ''
      console.log(`✓ [${i + 1}/${records.length}] ${row.name}${reviewInfo}`)
    } catch (error) {
      errorCount++
      console.error(`✗ [${i + 1}/${records.length}] Error: ${row.name}:`, error)
    }
  }

  console.log('\n========================================')
  console.log(`Import completed!`)
  console.log(`Salons: ${successCount} success, ${errorCount} errors`)
  console.log(`Reviews: ${reviewsImported} imported, ${reviewsParseFailed} parse failures`)
  console.log('========================================')
}

importSalons().catch(console.error)
