/**
 * Restore original Google Maps URLs from JSON files
 * Run: npx tsx scripts/restore-original-urls.ts
 */

import { createClient } from '@supabase/supabase-js'
import * as fs from 'fs'
import * as path from 'path'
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

interface JsonSalonData {
  url?: string
  name: string
  address: string
}

async function main() {
  console.log('Restoring original Google Maps URLs...\n')

  // Read all JSON files
  const dataDir = path.join(process.cwd(), 'data', 'example_salons')
  const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.json'))

  let updated = 0
  let errors = 0

  for (const file of files) {
    const filePath = path.join(dataDir, file)
    const content = fs.readFileSync(filePath, 'utf-8')
    const data: JsonSalonData = JSON.parse(content)

    if (!data.url) {
      console.log(`Skipping ${data.name} - no URL`)
      continue
    }

    // Find salon by name and update URL
    const { data: updateData, error: updateError } = await supabase
      .from('salons')
      .update({ google_maps_url: data.url })
      .eq('name', data.name)
      .select('name')

    if (updateError) {
      console.error(`Error updating ${data.name}: ${updateError.message}`)
      errors++
    } else if (!updateData || updateData.length === 0) {
      console.log(`Salon not found: ${data.name}`)
      errors++
    } else {
      console.log(`Updated: ${data.name}`)
      updated++
    }
  }

  console.log('\n=== Restore Complete ===')
  console.log(`Updated: ${updated}`)
  console.log(`Errors: ${errors}`)
}

main().catch(console.error)
