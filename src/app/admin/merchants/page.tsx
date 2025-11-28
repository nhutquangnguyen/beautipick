import { createClient } from '@/lib/supabase/server'
import { MerchantsTable } from '@/components/admin/merchants-table'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import Link from 'next/link'

export default async function MerchantsPage() {
  const supabase = await createClient()

  const { data: salons, error } = await supabase
    .from('salons')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching salons:', error)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Merchants</h1>
        <Link href="/admin/merchants/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Merchant
          </Button>
        </Link>
      </div>

      <MerchantsTable salons={salons || []} />
    </div>
  )
}
