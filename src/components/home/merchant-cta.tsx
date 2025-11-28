import { Button } from '@/components/ui/button'
import { Store, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export function MerchantCTA() {
  return (
    <section className="py-10">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-muted/50 rounded-xl p-6 border flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-3 flex-1">
              <div className="p-2 rounded-lg bg-primary/10">
                <Store className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Own a top-rated salon?</p>
                <p className="text-sm text-muted-foreground">Get listed on BeautiPick</p>
              </div>
            </div>
            <Link href="/merchant/join">
              <Button variant="outline" size="sm" className="gap-1.5">
                Apply to Join
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
