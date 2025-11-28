/**
 * Fix Google Maps URLs for existing salons
 * Run: npx tsx scripts/fix-google-maps-urls.ts
 */

import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Generate a proper Google Maps URL using coordinates
function generateGoogleMapsUrl(name: string, lat: number | null, lng: number | null): string {
  if (lat && lng) {
    // Direct link to coordinates - most reliable
    return `https://www.google.com/maps?q=${lat},${lng}`
  }
  // Fallback to name search (less reliable)
  const encodedName = encodeURIComponent(name)
  return `https://www.google.com/maps/search/${encodedName}`
}

async function main() {
  console.log('Fetching salons...\n')

  const { data: salons, error } = await supabase
    .from('salons')
    .select('id, name, latitude, longitude, google_maps_url')

  if (error) {
    console.error('Error fetching salons:', error.message)
    process.exit(1)
  }

  console.log(`Found ${salons.length} salons to update\n`)

  let updated = 0
  let errors = 0

  for (const salon of salons) {
    // Generate new Google Maps URL using coordinates
    const newUrl = generateGoogleMapsUrl(salon.name, salon.latitude, salon.longitude)

    const { data: updateData, error: updateError } = await supabase
      .from('salons')
      .update({ google_maps_url: newUrl })
      .eq('id', salon.id)
      .select('google_maps_url')

    if (updateError) {
      console.error(`Error updating ${salon.name}: ${updateError.message}`)
      errors++
    } else if (!updateData || updateData.length === 0) {
      console.error(`No rows updated for ${salon.name} - RLS may be blocking updates`)
      errors++
    } else {
      console.log(`Updated: ${salon.name}`)
      console.log(`  New URL: ${newUrl.substring(0, 60)}...`)
      updated++
    }
  }

  console.log('\n=== Update Complete ===')
  console.log(`Updated: ${updated}`)
  console.log(`Errors: ${errors}`)
}

main().catch(console.error)
