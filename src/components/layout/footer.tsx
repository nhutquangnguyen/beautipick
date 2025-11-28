import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="text-xl font-bold bg-gradient-to-r from-primary to-pink-500 bg-clip-text text-transparent">
              BeautiPick
            </h3>
            <p className="text-sm text-muted-foreground">
              Discover and book the best beauty salons, spas, and wellness centers near you.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Discover</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/salons?category=hair" className="hover:text-foreground transition-colors">Hair Salons</Link></li>
              <li><Link href="/salons?category=spa" className="hover:text-foreground transition-colors">Spas</Link></li>
              <li><Link href="/salons?category=nails" className="hover:text-foreground transition-colors">Nail Studios</Link></li>
              <li><Link href="/salons?category=barber" className="hover:text-foreground transition-colors">Barbershops</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Popular Services</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/salons?service=haircut" className="hover:text-foreground transition-colors">Haircuts</Link></li>
              <li><Link href="/salons?service=color" className="hover:text-foreground transition-colors">Hair Color</Link></li>
              <li><Link href="/salons?service=massage" className="hover:text-foreground transition-colors">Massage</Link></li>
              <li><Link href="/salons?service=facial" className="hover:text-foreground transition-colors">Facials</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/help" className="hover:text-foreground transition-colors">Help Center</Link></li>
              <li><Link href="/contact" className="hover:text-foreground transition-colors">Contact Us</Link></li>
              <li><Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-foreground transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} BeautiPick. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
