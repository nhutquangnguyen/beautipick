import { Search, Filter, Phone } from 'lucide-react'

const steps = [
  {
    icon: Search,
    step: '1',
    title: 'Search or Browse',
    description: 'Find salons by service, location, or category. Every result is pre-vetted for quality.',
  },
  {
    icon: Filter,
    step: '2',
    title: 'Compare & Choose',
    description: 'View real photos, verified reviews, services, and prices. All the info you need in one place.',
  },
  {
    icon: Phone,
    step: '3',
    title: 'Contact Directly',
    description: 'Found your perfect salon? Reach out via phone or visit their website to make an appointment.',
  },
]

export function HowItWorks() {
  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">
            How BeautiPick works
          </h2>
          <p className="text-muted-foreground">
            Find your perfect salon in minutes
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((item, index) => (
              <div key={item.step} className="relative">
                {/* Connector line - hidden on mobile, shown on md+ */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-[2px] bg-border" />
                )}

                <div className="text-center">
                  <div className="relative inline-flex mb-4">
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                      <item.icon className="h-7 w-7 text-primary" />
                    </div>
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
