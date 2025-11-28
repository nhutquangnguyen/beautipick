import { ShieldCheck, Star, Clock, BadgeCheck } from 'lucide-react'

const features = [
  {
    icon: Star,
    title: '4.5+ Star Rating',
    description: 'Only highly-rated salons',
  },
  {
    icon: BadgeCheck,
    title: '100+ Reviews',
    description: 'Verified quality consistency',
  },
  {
    icon: Clock,
    title: 'Recently Active',
    description: 'Current & responsive salons',
  },
]

export function WhyChooseUs() {
  return (
    <section className="py-12 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-3">
              <ShieldCheck className="h-4 w-4" />
              Why BeautiPick
            </div>
            <h2 className="text-xl md:text-2xl font-bold">
              Only the best make the cut
            </h2>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-3 gap-4">
            {features.map((item) => (
              <div
                key={item.title}
                className="text-center"
              >
                <div className="inline-flex p-3 rounded-xl bg-primary/10 mb-3">
                  <item.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold text-sm mb-1">{item.title}</h3>
                <p className="text-muted-foreground text-xs">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
