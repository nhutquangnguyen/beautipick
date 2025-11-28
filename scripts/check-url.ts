import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
)

async function main() {
  const { data, error } = await supabase
    .from('salons')
    .select('name, google_maps_url')
    .limit(5)

  if (error) {
    console.error('Error:', error.message)
    return
  }

  console.log('Database values:')
  data?.forEach(s => {
    console.log(`${s.name}: ${s.google_maps_url?.substring(0, 80)}...`)
  })
}
main()
