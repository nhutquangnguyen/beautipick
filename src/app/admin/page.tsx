import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Store, Star, MessageSquare, Tag } from 'lucide-react'

export default async function AdminDashboard() {
  const supabase = await createClient()

  // Fetch stats
  const [
    { count: merchantCount },
    { count: reviewCount },
    { count: categoryCount },
  ] = await Promise.all([
    supabase.from('salons').select('*', { count: 'exact', head: true }),
    supabase.from('reviews').select('*', { count: 'exact', head: true }),
    supabase.from('categories').select('*', { count: 'exact', head: true }),
  ])

  // Get average rating
  const { data: salons } = await supabase.from('salons').select('rating')
  const salonList = salons as { rating: number }[] | null
  const avgRating = salonList && salonList.length > 0
    ? (salonList.reduce((sum, s) => sum + (s.rating || 0), 0) / salonList.length).toFixed(1)
    : '0.0'

  const stats = [
    {
      title: 'Total Merchants',
      value: merchantCount || 0,
      icon: Store,
      color: 'text-blue-500',
    },
    {
      title: 'Average Rating',
      value: avgRating,
      icon: Star,
      color: 'text-yellow-500',
    },
    {
      title: 'Total Reviews',
      value: reviewCount || 0,
      icon: MessageSquare,
      color: 'text-green-500',
    },
    {
      title: 'Categories',
      value: categoryCount || 0,
      icon: Tag,
      color: 'text-purple-500',
    },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
