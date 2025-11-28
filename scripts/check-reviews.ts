import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing env vars')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey)

async function check() {
  const { data, error } = await supabase
    .from('salons')
    .select('name, review_count')
    .order('review_count', { ascending: true })
    .limit(20)

  if (error) {
    console.error(error)
    return
  }

  console.log('Merchants with lowest review_count in DB:')
  data?.forEach(s => console.log(`  ${s.name.substring(0, 45)}: ${s.review_count}`))

  // Count how many have review_count stored in reviews table
  const { data: reviewCounts } = await supabase
    .from('reviews')
    .select('salon_id')

  const salonReviewCounts: Record<string, number> = {}
  reviewCounts?.forEach(r => {
    salonReviewCounts[r.salon_id] = (salonReviewCounts[r.salon_id] || 0) + 1
  })

  console.log('\nActual reviews in reviews table (sample):')
  const entries = Object.entries(salonReviewCounts).slice(0, 5)
  for (const [salonId, count] of entries) {
    const { data: salon } = await supabase
      .from('salons')
      .select('name, review_count')
      .eq('id', salonId)
      .single()
    if (salon) {
      console.log(`  ${salon.name.substring(0, 40)}: review_count=${salon.review_count}, actual_reviews=${count}`)
    }
  }
}

check()
