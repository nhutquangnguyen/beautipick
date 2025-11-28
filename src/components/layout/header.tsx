'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Menu, User } from 'lucide-react'

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <span className="text-2xl font-bold bg-gradient-to-r from-primary to-pink-500 bg-clip-text text-transparent">
              BeautiPick
            </span>
          </Link>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            {/* Login Button - Desktop */}
            <Link href="/login" className="hidden md:block">
              <Button variant="ghost" className="gap-2">
                <User className="h-4 w-4" />
                Log in
              </Button>
            </Link>

            {/* Mobile Menu */}
            <Sheet>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <nav className="flex flex-col gap-4 mt-8">
                  <Link href="/salons">
                    <Button variant="ghost" className="w-full justify-start">
                      Browse Salons
                    </Button>
                  </Link>
                  <Link href="/map-explore">
                    <Button variant="ghost" className="w-full justify-start">
                      Explore Map
                    </Button>
                  </Link>
                  <div className="border-t pt-4">
                    <Link href="/login">
                      <Button variant="default" className="w-full gap-2">
                        <User className="h-4 w-4" />
                        Log in
                      </Button>
                    </Link>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  )
}
