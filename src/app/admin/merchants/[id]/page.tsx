import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { MerchantForm } from '@/components/admin/merchant-form'
import { MerchantImages } from '@/components/admin/merchant-images'
import type { Salon, Category, OpeningHour, SalonImage } from '@/types/database'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditMerchantPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch salon data
  const { data: salonData, error } = await supabase
    .from('salons')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !salonData) {
    notFound()
  }

  const salon = salonData as Salon

  // Fetch categories, opening hours, and images
  const [{ data: categories }, { data: openingHours }, { data: images }] = await Promise.all([
    supabase.from('categories').select('*').order('name'),
    supabase.from('opening_hours').select('*').eq('salon_id', id).order('day_of_week'),
    supabase.from('salon_images').select('*').eq('salon_id', id).order('order'),
  ])

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-3xl font-bold">Edit Merchant</h1>

      <MerchantImages
        salonId={salon.id}
        images={(images || []) as SalonImage[]}
      />

      <MerchantForm
        salon={salon}
        categories={(categories || []) as Category[]}
        openingHours={(openingHours || []) as OpeningHour[]}
      />
    </div>
  )
}
