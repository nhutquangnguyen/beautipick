import { createClient } from '@/lib/supabase/server'
import { MerchantForm } from '@/components/admin/merchant-form'

export default async function NewMerchantPage() {
  const supabase = await createClient()

  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('name')

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Add New Merchant</h1>
      <MerchantForm categories={categories || []} />
    </div>
  )
}
