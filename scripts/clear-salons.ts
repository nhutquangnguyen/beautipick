import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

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

async function clearSalonData() {
  console.log('Starting to clear all salon data...\n')

  // Delete in order to respect foreign key constraints
  // Or rely on CASCADE if set up properly

  // 1. Delete salon_amenities (junction table)
  console.log('Deleting salon_amenities...')
  const { error: amenitiesError } = await supabase
    .from('salon_amenities')
    .delete()
    .neq('salon_id', '00000000-0000-0000-0000-000000000000') // Delete all (workaround for "delete all" requirement)

  if (amenitiesError) {
    console.error('Error deleting salon_amenities:', amenitiesError.message)
  } else {
    console.log('✓ Deleted salon_amenities records')
  }

  // 2. Delete reviews
  console.log('Deleting reviews...')
  const { error: reviewsError } = await supabase
    .from('reviews')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000')

  if (reviewsError) {
    console.error('Error deleting reviews:', reviewsError.message)
  } else {
    console.log('✓ Deleted reviews')
  }

  // 3. Delete opening_hours
  console.log('Deleting opening_hours...')
  const { error: hoursError } = await supabase
    .from('opening_hours')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000')

  if (hoursError) {
    console.error('Error deleting opening_hours:', hoursError.message)
  } else {
    console.log('✓ Deleted opening_hours')
  }

  // 4. Delete salon_images
  console.log('Deleting salon_images...')
  const { error: imagesError } = await supabase
    .from('salon_images')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000')

  if (imagesError) {
    console.error('Error deleting salon_images:', imagesError.message)
  } else {
    console.log('✓ Deleted salon_images')
  }

  // 5. Delete salons
  console.log('Deleting salons...')
  const { error: salonsError } = await supabase
    .from('salons')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000')

  if (salonsError) {
    console.error('Error deleting salons:', salonsError.message)
  } else {
    console.log('✓ Deleted salons')
  }

  // Verify deletion
  console.log('\nVerifying deletion...')
  const { count: remainingSalons } = await supabase
    .from('salons')
    .select('*', { count: 'exact', head: true })

  console.log(`\nRemaining salons in database: ${remainingSalons || 0}`)
  console.log('\n✓ Salon data clearing complete!')
}

clearSalonData().catch(console.error)
