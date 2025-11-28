import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Scissors, Sparkles, Hand } from 'lucide-react'

const categories = [
  {
    name: 'Hair Salon',
    description: 'Cuts, color, styling & treatments',
    icon: Scissors,
    href: '/salons?category=Hair Salon',
    gradient: 'from-pink-500 to-rose-500',
  },
  {
    name: 'Nail Salon',
    description: 'Manicures, pedicures & nail art',
    icon: Hand,
    href: '/salons?category=Nail Salon',
    gradient: 'from-rose-400 to-pink-500',
  },
  {
    name: 'Spa',
    description: 'Massage, facials & relaxation',
    icon: Sparkles,
    href: '/salons?category=Spa',
    gradient: 'from-purple-500 to-indigo-500',
  },
]

export function CategoriesSection() {
  return (
    <section className="py-10">
      <div className="container mx-auto px-4">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold">Browse by Category</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Find exactly what you&apos;re looking for
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 md:gap-4 max-w-2xl mx-auto">
          {categories.map((category) => (
            <Link key={category.name} href={category.href}>
              <Card className="h-full hover:shadow-md transition-all duration-300 group cursor-pointer overflow-hidden">
                <CardContent className="p-4 text-center">
                  <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${category.gradient} mb-3 group-hover:scale-110 transition-transform duration-300`}>
                    <category.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-base">{category.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1 hidden sm:block">
                    {category.description}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
