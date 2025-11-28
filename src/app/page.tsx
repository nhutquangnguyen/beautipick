import { HomeContent } from '@/components/home/home-content'
import { WhyChooseUs } from '@/components/home/why-choose-us'
import { FeaturedSalons } from '@/components/home/featured-salons'
import { MerchantCTA } from '@/components/home/merchant-cta'

export default function Home() {
  return (
    <>
      {/* Hero + Near You (client-side with category filter state) */}
      <HomeContent />

      {/* Why Choose Us */}
      <WhyChooseUs />

      {/* Top Rated */}
      <FeaturedSalons />

      {/* Merchant CTA */}
      <MerchantCTA />
    </>
  )
}
