/**
 * Import script for loading JSON salon data into Supabase
 *
 * Before running, add SUPABASE_SERVICE_ROLE_KEY to your .env.local:
 * You can find it in your Supabase Dashboard > Settings > API > Service Role Key
 *
 * Run: npx tsx scripts/import-salons.ts
 */

import { createClient } from '@supabase/supabase-js'
import * as fs from 'fs'
import * as path from 'path'
import * as dotenv from 'dotenv'

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing environment variables. Please set:')
  console.error('- NEXT_PUBLIC_SUPABASE_URL')
  console.error('- SUPABASE_SERVICE_ROLE_KEY (recommended) or NEXT_PUBLIC_SUPABASE_ANON_KEY')
  console.error('')
  console.error('Add SUPABASE_SERVICE_ROLE_KEY to .env.local from:')
  console.error('Supabase Dashboard > Settings > API > Service Role Key')
  process.exit(1)
}

if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.warn('⚠️  Using anon key - make sure insert policies are enabled or add SUPABASE_SERVICE_ROLE_KEY')
  console.warn('')
}

// Create Supabase client (service role key bypasses RLS)
const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Category mapping from JSON categories to database categories
const categoryMapping: Record<string, string> = {
  'Fitness center': 'Fitness Center',
  'Gym': 'Fitness Center',
  'Health club': 'Fitness Center',
  'Yoga studio': 'Yoga Studio',
  'Make-up artist': 'Beauty Salon',
  'Makeup artist': 'Beauty Salon',
  'Bridal shop': 'Beauty Salon',
  'Bridal studio': 'Beauty Salon',
  'Skin care clinic': 'Skincare',
  'Skincare clinic': 'Skincare',
  'Beauty school': 'Beauty Salon',
  'Makeup academy': 'Beauty Salon',
  'Hair salon': 'Hair Salon',
  'Barbershop': 'Barbershop',
  'Nail salon': 'Nail Studio',
  'Spa': 'Spa & Wellness',
  'Massage therapist': 'Massage',
}

// New categories to add if not exists
const newCategories = [
  { name: 'Make-up Artist', slug: 'make-up-artist', icon: 'brush' },
  { name: 'Bridal Studio', slug: 'bridal-studio', icon: 'heart' },
  { name: 'Beauty School', slug: 'beauty-school', icon: 'graduation-cap' },
]

interface JsonSalonData {
  url?: string
  name: string
  address: string
  rating?: number
  total_reviews?: number
  phone?: string | null
  website?: string | null
  category?: string
  hours?: Record<string, string> | null
  coordinates?: {
    latitude: number
    longitude: number
  }
  image_urls?: string[]
  reviews?: {
    author: string
    rating: number
    time: string
    text?: string
  }[]
}

// Generate slug from name
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

// Parse Vietnamese address to extract district and city
function parseAddress(address: string): { district: string | null; city: string | null; country: string | null } {
  const parts = address.split(',').map(p => p.trim())

  let district: string | null = null
  let city: string | null = null
  let country: string | null = null

  // Look for district patterns
  for (const part of parts) {
    if (part.match(/Quận \d+|Quận [A-Za-zÀ-ỹ]+|District \d+/i)) {
      district = part
    }
    if (part.match(/Phường|Ward/i) && !district) {
      district = part
    }
    if (part.match(/Thành phố|Ho Chi Minh|Hồ Chí Minh|HCMC|Hanoi|Hà Nội|Da Nang|Đà Nẵng/i)) {
      city = part.replace(/Thành phố /i, '')
    }
    if (part.match(/Vietnam|Singapore|Thailand|Malaysia/i)) {
      country = part
    }
  }

  return { district, city, country }
}

// Extract Google Place ID from URL
function extractPlaceId(url: string): string | null {
  const match = url.match(/!1s(0x[a-f0-9]+:[a-f0-9x]+)/)
  if (match) return match[1]

  const match2 = url.match(/place_id=([^&]+)/)
  if (match2) return match2[1]

  return null
}


async function main() {
  console.log('Starting import...\n')

  // 1. First, ensure new categories exist
  console.log('Checking categories...')
  const { data: existingCategories } = await supabase
    .from('categories')
    .select('*')

  const existingCategoryNames = new Set(existingCategories?.map(c => c.name) || [])

  for (const cat of newCategories) {
    if (!existingCategoryNames.has(cat.name)) {
      const { error } = await supabase.from('categories').insert(cat)
      if (error) {
        console.log(`  Category "${cat.name}" might already exist or error: ${error.message}`)
      } else {
        console.log(`  Added category: ${cat.name}`)
      }
    }
  }

  // Refresh categories
  const { data: categories } = await supabase.from('categories').select('*')
  const categoryMap = new Map(categories?.map(c => [c.name, c]) || [])

  // 2. Read all JSON files
  const dataDir = path.join(process.cwd(), 'data', 'full_merchant')
  const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.json'))

  console.log(`\nFound ${files.length} JSON files to import\n`)

  let successCount = 0
  let errorCount = 0

  for (const file of files) {
    const filePath = path.join(dataDir, file)
    console.log(`Processing: ${file}`)

    try {
      const content = fs.readFileSync(filePath, 'utf-8')
      const data: JsonSalonData = JSON.parse(content)

      // Map category
      let categoryName = data.category || 'Beauty Salon'
      if (categoryMapping[categoryName]) {
        categoryName = categoryMapping[categoryName]
      }
      const category = categoryMap.get(categoryName) || categoryMap.get('Beauty Salon')

      // Parse address
      const { district, city, country } = parseAddress(data.address)

      // Generate unique slug
      let baseSlug = generateSlug(data.name)
      let slug = baseSlug
      let counter = 0

      // Check for slug uniqueness
      while (true) {
        const { data: existing } = await supabase
          .from('salons')
          .select('id')
          .eq('slug', slug)
          .single()

        if (!existing) break
        counter++
        slug = `${baseSlug}-${counter}`
      }

      // Extract place_id from URL
      const placeId = data.url ? extractPlaceId(data.url) : null

      // Insert salon - use original Google Maps URL directly
      const salonData = {
        name: data.name,
        slug,
        category_id: category?.id || null,
        category_name: categoryName,
        address: data.address,
        district,
        city,
        country,
        latitude: data.coordinates?.latitude || null,
        longitude: data.coordinates?.longitude || null,
        phone: data.phone || null,
        website: data.website || null,
        google_maps_url: data.url || null, // Use original Google Maps URL
        source_url: data.url || null,
        place_id: placeId,
        rating: data.rating || 0,
        review_count: data.total_reviews || 0,
        price_range: 2, // Default to medium
        cover_image: data.image_urls?.[0] || null,
        verified: false,
        featured: false,
      }

      const { data: salon, error: salonError } = await supabase
        .from('salons')
        .insert(salonData)
        .select()
        .single()

      if (salonError) {
        console.error(`  Error inserting salon: ${salonError.message}`)
        errorCount++
        continue
      }

      console.log(`  Inserted salon: ${salon.name} (${salon.slug})`)

      // Insert images
      if (data.image_urls && data.image_urls.length > 0) {
        const imageRecords = data.image_urls.map((url, index) => ({
          salon_id: salon.id,
          url,
          alt: `${data.name} image ${index + 1}`,
          order: index,
          is_cover: index === 0,
        }))

        const { error: imageError } = await supabase
          .from('salon_images')
          .insert(imageRecords)

        if (imageError) {
          console.error(`  Error inserting images: ${imageError.message}`)
        } else {
          console.log(`  Inserted ${imageRecords.length} images`)
        }
      }

      // Insert reviews
      if (data.reviews && data.reviews.length > 0) {
        const reviewRecords = data.reviews.map(review => ({
          salon_id: salon.id,
          user_name: review.author,
          rating: review.rating,
          comment: review.text || null,
          review_time_text: review.time,
          source: 'google',
        }))

        const { error: reviewError } = await supabase
          .from('reviews')
          .insert(reviewRecords)

        if (reviewError) {
          console.error(`  Error inserting reviews: ${reviewError.message}`)
        } else {
          console.log(`  Inserted ${reviewRecords.length} reviews`)
        }
      }

      successCount++
      console.log('')
    } catch (error) {
      console.error(`  Error processing file: ${error}`)
      errorCount++
    }
  }

  console.log('\n=== Import Complete ===')
  console.log(`Success: ${successCount}`)
  console.log(`Errors: ${errorCount}`)
}

main().catch(console.error)
