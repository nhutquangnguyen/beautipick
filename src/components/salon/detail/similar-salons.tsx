import { createClient } from '@/lib/supabase/server'
import { SalonCard } from '@/components/salon/salon-card'
import type { Salon } from '@/types/database'
import { ChevronRight } from 'lucide-react'
import Link from 'next/link'

interface SimilarSalonsProps {
  currentSalonId: string
  categoryId: string | null
  categoryName: string | null
}

export async function SimilarSalons({ currentSalonId, categoryId, categoryName }: SimilarSalonsProps) {
  if (!categoryId) {
    return null
  }

  const supabase = await createClient()

  // Fetch salons in the same category, excluding current salon
  const { data: salonsData, error } = await supabase
    .from('salons')
    .select('*')
    .eq('category_id', categoryId)
    .neq('id', currentSalonId)
    .order('rating', { ascending: false })
    .limit(4)

  if (error || !salonsData || salonsData.length === 0) {
    return null
  }

  const salons = salonsData as Salon[]

  return (
    <section className="py-12 border-t">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Similar {categoryName || 'Salons'}</h2>
        {categoryId && (
          <Link
            href={`/salons?category=${categoryId}`}
            className="text-sm text-primary hover:underline flex items-center gap-1"
          >
            View all
            <ChevronRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {salons.map((salon) => (
          <SalonCard key={salon.id} salon={salon} compact />
        ))}
      </div>
    </section>
  )
}
