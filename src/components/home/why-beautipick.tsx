import { ShieldCheck, Star, Clock, BadgeCheck } from 'lucide-react'

const criteria = [
  {
    icon: Star,
    title: '4.5+ Star Rating',
    description: 'Only salons with consistently high ratings make it to our platform.',
  },
  {
    icon: BadgeCheck,
    title: '100+ Verified Reviews',
    description: 'Substantial review history ensures quality is consistent, not a fluke.',
  },
  {
    icon: Clock,
    title: 'Recently Active',
    description: 'Recent reviews confirm the salon is still delivering quality.',
  },
]

export function WhyBeautipick() {
  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <ShieldCheck className="h-4 w-4" />
            Our Quality Standard
          </div>
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Not every salon makes the cut
          </h2>
          <p className="text-muted-foreground">
            BeautiPick is a curated collection of salons that meet our strict quality criteria.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {criteria.map((item) => (
            <div
              key={item.title}
              className="bg-background rounded-xl p-5 border shadow-sm text-center"
            >
              <div className="inline-flex p-3 rounded-xl bg-primary/10 mb-3">
                <item.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{item.title}</h3>
              <p className="text-muted-foreground text-sm">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
