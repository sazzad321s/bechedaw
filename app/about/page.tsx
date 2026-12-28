import Link from "next/link"
import { Bot, CheckCircle2, CreditCard, ShieldCheck, Store } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <div className="space-y-4 text-center">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
          About Bechedaw.com
        </p>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          Reimagining Community Buying &amp; Selling in Bangladesh
        </h1>
        <p className="mx-auto max-w-2xl text-muted-foreground">
          Bechedaw.com is built to make second-hand and local commerce safe, transparent, and
          effortless. Every seller is verified, every listing is moderated, and every payment is
          protected by Stripe.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {[
          {
            icon: ShieldCheck,
            title: "NID-Verified Sellers",
            desc: "Buyers can shop with confidence knowing seller applications are reviewed by our moderation team.",
          },
          {
            icon: CheckCircle2,
            title: "Moderated Quality",
            desc: "Listings go through approval before going live so you see real products at honest prices.",
          },
          {
            icon: CreditCard,
            title: "Server-Verified Stripe Checkout",
            desc: "Prices are fetched directly from MongoDB and verified server-side after checkout.",
          },
          {
            icon: Bot,
            title: "Bechedaw AI Assistant",
            desc: "Powered by Google Gemini and live database search to help you discover deals faster.",
          },
        ].map((item) => {
          const Icon = item.icon
          return (
            <Card key={item.title} className="border-border/80">
              <CardContent className="flex gap-4 p-6">
                <div className="bg-purple-gradient flex size-11 shrink-0 items-center justify-center rounded-xl text-white">
                  <Icon className="size-5" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-semibold">{item.title}</h2>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="bg-purple-gradient flex flex-col items-center justify-between gap-4 rounded-3xl p-8 text-white sm:flex-row">
        <div className="flex items-center gap-4">
          <Store className="size-10 shrink-0" />
          <div>
            <h3 className="font-display text-xl font-bold">Ready to start selling?</h3>
            <p className="text-sm text-purple-100">
              Apply for a verified seller account in under two minutes.
            </p>
          </div>
        </div>
        <Link href="/become-seller">
          <Button className="bg-white text-purple-950 hover:bg-purple-50">Become a Seller</Button>
        </Link>
      </div>
    </div>
  )
}
