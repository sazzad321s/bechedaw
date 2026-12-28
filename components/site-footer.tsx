"use client"

import * as React from "react"
import Link from "next/link"
import { Mail, MapPin, Phone, ShoppingBag } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"

export function SiteFooter() {
  const [email, setEmail] = React.useState("")

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    toast.add({
      title: "Subscribed!",
      description: "You will receive weekly featured deals from Bechedaw.com.",
      type: "success",
    })
    setEmail("")
  }

  return (
    <footer className="border-t bg-card/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="bg-purple-gradient flex size-9 items-center justify-center rounded-xl text-white">
                <ShoppingBag className="size-5" />
              </div>
              <span className="font-display text-xl font-bold">
                Bechedaw<span className="text-purple-gradient">.com</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Bangladesh&apos;s trusted community buy &amp; sell marketplace. Verified sellers,
              moderated listings, Stripe-secured payments, and AI-powered discovery.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X (formerly Twitter)"
                className="inline-flex size-9 items-center justify-center rounded-lg border bg-background text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
              >
                <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="inline-flex size-9 items-center justify-center rounded-lg border bg-background text-sm font-semibold text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
              >
                f
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="inline-flex size-9 items-center justify-center rounded-lg border bg-background text-xs font-bold text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
              >
                in
              </a>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold tracking-wide uppercase">Marketplace</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/listings" className="hover:text-foreground">
                  Browse Listings
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-foreground">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/become-seller" className="hover:text-foreground">
                  Become a Seller
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-foreground">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground">
                  Contact &amp; Terms
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold tracking-wide uppercase">Contact Info</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" />
                <span>Banani, Dhaka 1213, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-primary" />
                <span>support@bechedaw.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-4 text-primary" />
                <span>+880 1700-000000</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold tracking-wide uppercase">Newsletter</h3>
            <p className="mb-3 text-sm text-muted-foreground">
              Get curated weekly deals and trusted seller highlights.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-9"
              />
              <Button
                type="submit"
                size="sm"
                className="bg-purple-gradient shrink-0 text-white"
              >
                Join
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Bechedaw.com. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/about" className="hover:text-foreground">
              Privacy Policy
            </Link>
            <Link href="/contact" className="hover:text-foreground">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
