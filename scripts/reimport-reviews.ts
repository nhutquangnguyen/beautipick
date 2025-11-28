/**
 * Re-import reviews for merchants that are missing them
 *
 * Run: npx tsx scripts/reimport-reviews.ts
 */

import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import * as fs from 'fs'
import { parse } from 'csv-parse/sync'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey)

// CSV file path - update this to your CSV location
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

function parseReviews(reviewsStr: string): Array<{
  author: string
  rating: number
  time: string
  text?: string
}> {
  if (!reviewsStr || reviewsStr.trim() === '' || reviewsStr === '[]') return []

  try {
    // Method 1: Try direct JSON parse first
    try {
      const parsed = JSON.parse(reviewsStr)
      if (Array.isArray(parsed)) return parsed
    } catch {
      // Continue
    }

    // Method 2: Handle Python dict format with regex
    const reviews: Array<{ author: string; rating: number; time: string; text?: string }> = []

    // Match each review - handle text that may contain quotes
    const reviewRegex = /\{[^}]*'author':\s*'([^']*)'[^}]*'rating':\s*(\d+)[^}]*'time':\s*'([^']*)'[^}]*(?:'text':\s*'([^']*)')?\s*\}/g

    let match
    while ((match = reviewRegex.exec(reviewsStr)) !== null) {
      reviews.push({
        author: match[1] || 'Anonymous',
        rating: parseInt(match[2]) || 5,
        time: match[3] || '',
        text: match[4] || undefined,
      })
    }

    if (reviews.length > 0) return reviews

    // Method 3: More aggressive - extract individual review blocks
    const blockRegex = /\{'author':[^}]+\}/g
    const blocks = reviewsStr.match(blockRegex) || []

    for (const block of blocks) {
      const authorMatch = block.match(/'author':\s*'([^']*)'/)
      const ratingMatch = block.match(/'rating':\s*(\d+)/)
      const timeMatch = block.match(/'time':\s*'([^']*)'/)
      const textMatch = block.match(/'text':\s*'([^']*)'/)

      if (authorMatch && ratingMatch) {
        reviews.push({
          author: authorMatch[1] || 'Anonymous',
          rating: parseInt(ratingMatch[1]) || 5,
          time: timeMatch?.[1] || '',
          text: textMatch?.[1] || undefined,
        })
      }
    }

    return reviews
  } catch {
    return []
  }
}

async function main() {
  console.log('=== Re-import Reviews Script ===\n')

  // 1. Get all salons that have 0 reviews in the reviews table
  console.log('Finding salons without reviews...')

  const { data: salonsData } = await supabase
    .from('salons')
    .select('id, name, source_url, review_count')
    .order('name')

  if (!salonsData || salonsData.length === 0) {
    console.log('No salons found')
    return
  }

  // Get count of reviews for each salon
  const { data: reviewCounts } = await supabase
    .from('reviews')
    .select('salon_id')

  const salonReviewCounts: Record<string, number> = {}
  reviewCounts?.forEach(r => {
    salonReviewCounts[r.salon_id] = (salonReviewCounts[r.salon_id] || 0) + 1
  })

  // Find salons with 0 actual reviews but have review_count > 0
  const salonsNeedingReviews = salonsData.filter(s => {
    const actualReviews = salonReviewCounts[s.id] || 0
    return actualReviews === 0 && s.review_count > 0
  })

  console.log(`Found ${salonsNeedingReviews.length} salons with missing reviews\n`)

  if (salonsNeedingReviews.length === 0) {
    console.log('All salons have reviews!')
    return
  }

  // 2. Read CSV and build lookup by URL
  console.log('Reading CSV file...')

  if (!fs.existsSync(CSV_FILE_PATH)) {
    console.error(`CSV file not found: ${CSV_FILE_PATH}`)
    return
  }

  const csvContent = fs.readFileSync(CSV_FILE_PATH, 'utf-8')
  const records: CsvRow[] = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    relax_quotes: true,
    relax_column_count: true,
  })

  // Build lookup by URL and name
  const csvByUrl = new Map<string, CsvRow>()
  const csvByName = new Map<string, CsvRow>()

  for (const row of records) {
    if (row.url) csvByUrl.set(row.url, row)
    if (row.name) csvByName.set(row.name.toLowerCase().trim(), row)
  }

  console.log(`Loaded ${records.length} records from CSV\n`)

  // 3. Re-import reviews for each salon
  let successCount = 0
  let failCount = 0

  for (const salon of salonsNeedingReviews) {
    // Try to find matching CSV row
    let csvRow = salon.source_url ? csvByUrl.get(salon.source_url) : null

    if (!csvRow) {
      csvRow = csvByName.get(salon.name.toLowerCase().trim())
    }

    if (!csvRow) {
      console.log(`❌ ${salon.name} - No matching CSV row found`)
      failCount++
      continue
    }

    // Parse reviews
    const reviews = parseReviews(csvRow.reviews)

    if (reviews.length === 0) {
      console.log(`⚠️  ${salon.name} - Could not parse reviews from CSV`)
      failCount++
      continue
    }

    // Insert reviews
    const reviewData = reviews.slice(0, 10).map(review => ({
      salon_id: salon.id,
      user_name: review.author || 'Anonymous',
      rating: review.rating || 5,
      comment: review.text || null,
      review_time_text: review.time || '',
      source: 'google_maps',
    }))

    const { error } = await supabase.from('reviews').insert(reviewData)

    if (error) {
      console.log(`❌ ${salon.name} - Insert error: ${error.message}`)
      failCount++
    } else {
      console.log(`✅ ${salon.name} - Inserted ${reviewData.length} reviews`)
      successCount++
    }
  }

  console.log('\n=== Summary ===')
  console.log(`Success: ${successCount}`)
  console.log(`Failed: ${failCount}`)
}

main().catch(console.error)
