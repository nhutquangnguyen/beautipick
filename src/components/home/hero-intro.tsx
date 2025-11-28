'use client'

import { Button } from '@/components/ui/button'
import { ShieldCheck, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export function HeroIntro() {
  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-primary/5 to-background">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <ShieldCheck className="h-4 w-4" />
            Curated Quality
          </div>

          {/* Headline */}
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            Skip the guesswork.
            <br />
            <span className="text-primary">Find the best.</span>
          </h1>

          <p className="text-muted-foreground text-lg md:text-xl mb-8 max-w-2xl mx-auto">
            Every salon on BeautiPick is rated 4.5+ stars with 100+ verified reviews.
            We curated the best — you just explore and choose.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/salons">
              <Button size="lg" className="gap-2 h-12 px-8 rounded-xl">
                Explore Salons
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/map-explore">
              <Button variant="outline" size="lg" className="gap-2 h-12 px-8 rounded-xl">
                View on Map
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
