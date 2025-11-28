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

const CSV_FILE_PATH = '/Users/macbook/Projects/github/P/gg-map-crawler/ggmap_data_choiced.csv'

interface CsvRow {
  name: string
  total_reviews: string
}

async function fixReviewCounts() {
  console.log('Reading CSV file...')

  const csvContent = fs.readFileSync(CSV_FILE_PATH, 'utf-8')
  const records: CsvRow[] = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    relax_quotes: true,
    relax_column_count: true,
  })

  console.log(`Found ${records.length} records in CSV\n`)

  let updatedCount = 0
  let errorCount = 0

  for (const row of records) {
    const reviewCount = parseInt(row.total_reviews) || 0

    // Find the salon by name
    const { data: salons, error: findError } = await supabase
      .from('salons')
      .select('id, name, review_count')
      .eq('name', row.name)
      .limit(1)

    if (findError || !salons || salons.length === 0) {
      console.log(`  Skip: "${row.name}" not found in DB`)
      continue
    }

    const salon = salons[0]

    if (salon.review_count !== reviewCount) {
      const { error: updateError } = await supabase
        .from('salons')
        .update({ review_count: reviewCount })
        .eq('id', salon.id)

      if (updateError) {
        console.error(`  Error updating ${salon.name}:`, updateError)
        errorCount++
      } else {
        console.log(`  Updated: ${salon.name.substring(0, 40)} | ${salon.review_count} -> ${reviewCount}`)
        updatedCount++
      }
    }
  }

  console.log('\n========================================')
  console.log(`Fix completed!`)
  console.log(`Updated: ${updatedCount}`)
  console.log(`Errors: ${errorCount}`)
  console.log('========================================')
}

fixReviewCounts().catch(console.error)
