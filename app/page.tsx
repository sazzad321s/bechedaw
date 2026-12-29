"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Layers,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
  Store,
  UserPlus,
} from "lucide-react"

import { ListingCard } from "@/components/listing-card"
import { Reveal } from "@/components/motion-reveal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { useSession } from "@/lib/auth-client"
import {
  addToWishlist,
  fetchCategories,
  fetchListings,
  fetchWishlist,
  removeFromWishlist,
} from "@/lib/api/marketplace"
import type { Category, Listing } from "@/types/marketplace"

const BANNER_SLIDES = [
  {
    src: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1200&q=85",
    alt: "Premium laptops and electronics on Bechedaw.com",
    tag: "Trending Tech",
    caption: "Verified Laptops & Smartphones",
  },
  {
    src: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1200&q=85",
    alt: "Luxury watches and lifestyle accessories",
    tag: "Lifestyle Deals",
    caption: "Authentic Watches & Fashion",
  },
  {
    src: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&q=85",
    alt: "Studio wireless headphones and audio gear",
    tag: "Top Audio",
    caption: "Inspected Headphones & Audio",
  },
  {
    src: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1200&q=85",
    alt: "Professional cameras and creator equipment",
    tag: "Creator Gear",
    caption: "Cameras & Lenses at Great Prices",
  },
]

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create an Account",
    desc: "Sign up in seconds as a buyer or apply to become a verified community seller.",
    icon: UserPlus,
  },
  {
    step: "02",
    title: "Browse or List a Product",
    desc: "Filter approved listings by category, price, condition, and city—or publish your own.",
    icon: Store,
  },
  {
    step: "03",
    title: "Complete Secure Payment",
    desc: "Checkout safely with Stripe using real-time database-verified pricing.",
    icon: CreditCard,
  },
  {
    step: "04",
    title: "Receive & Leave a Review",
    desc: "Confirm delivery from your dashboard and share an honest rating with the community.",
    icon: MessageSquareHeart,
  },
]

const WHY_CHOOSE = [
  {
    title: "Verified Sellers",
    desc: "Every seller submits NID and business details for admin verification before listing.",
    icon: ShieldCheck,
  },
  {
    title: "Moderated Listings",
    desc: "Listings are reviewed by moderators before appearing publicly to keep quality high.",
    icon: CheckCircle2,
  },
  {
    title: "Secure Payments",
    desc: "Stripe Checkout with server-side verification protects every transaction.",
    icon: CreditCard,
  },
  {
    title: "Community Reviews",
    desc: "Only verified buyers with delivered orders can submit authentic 1–5 star reviews.",
    icon: MessageSquareHeart,
  },
  {
    title: "AI Shopping Assistant",
    desc: "Ask Bechedaw Assistant in plain language to find real matching deals within your budget.",
    icon: Bot,
  },
]

export default function HomePage() {
  const { data: session } = useSession()
  const [featuredListings, setFeaturedListings] = React.useState<Listing[]>([])
  const [categories, setCategories] = React.useState<Category[]>([])
  const [wishlistIds, setWishlistIds] = React.useState<Set<string>>(new Set())
  const [loading, setLoading] = React.useState(true)
  const [activeSlide, setActiveSlide] = React.useState(0)

  React.useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % BANNER_SLIDES.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [])

  React.useEffect(() => {
    let active = true
    async function loadHomeData() {
      setLoading(true)
      try {
        const [featuredRes, catsRes] = await Promise.all([
          fetchListings({ featured: true, limit: 8 }),
          fetchCategories(),
        ])
        if (!active) return
        if (featuredRes.items.length > 0) {
          setFeaturedListings(featuredRes.items)
        } else {
          const fallbackRes = await fetchListings({ limit: 8 })
          if (active) setFeaturedListings(fallbackRes.items)
        }
        setCategories(catsRes.slice(0, 6))
      } catch {
        // Keep graceful empty state if API is offline
      } finally {
        if (active) setLoading(false)
      }
    }
    loadHomeData()
    return () => {
      active = false
    }
  }, [])

  React.useEffect(() => {
    if (!session?.user) {
      setWishlistIds(new Set())
      return
    }
    fetchWishlist()
      .then((items) => setWishlistIds(new Set(items.map((i) => i._id))))
      .catch(() => {})
  }, [session?.user])

  async function handleToggleWishlist(listingId: string) {
    if (!session?.user) {
      toast.add({
        title: "Sign in required",
        description: "Please log in to save listings to your wishlist.",
      })
      return
    }
    try {
      const isSaved = wishlistIds.has(listingId)
      const updated = isSaved
        ? await removeFromWishlist(listingId)
        : await addToWishlist(listingId)
      setWishlistIds(new Set(updated.map((i) => i._id)))
      toast.add({
        title: isSaved ? "Removed from wishlist" : "Saved to wishlist",
        type: "success",
      })
    } catch (err) {
      toast.add({
        title: "Action failed",
        description: err instanceof Error ? err.message : "Could not update wishlist",
        type: "error",
      })
    }
  }

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b bg-gradient-to-br from-violet-950 via-purple-900 to-indigo-950 text-white">
        <div className="animate-orb-drift pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-fuchsia-500/25 blur-3xl" />
        <div className="animate-orb-drift pointer-events-none absolute -bottom-24 -left-24 size-96 rounded-full bg-indigo-500/25 blur-3xl [animation-delay:2.5s]" />

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div className="space-y-6">
            <Badge className="animate-fade-up border-white/20 bg-white/10 text-purple-100 backdrop-blur-sm">
              <Sparkles className="mr-1.5 size-3.5 animate-pulse" />
              Bangladesh&apos;s Trusted Community Marketplace
            </Badge>
            <h1 className="animate-fade-up-delay-1 font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Buy &amp; Sell Smarter on{" "}
              <span className="bg-gradient-to-r from-purple-200 via-fuchsia-200 to-indigo-200 bg-clip-text text-transparent">
                Bechedaw.com
              </span>
            </h1>
            <p className="animate-fade-up-delay-2 max-w-xl text-base leading-relaxed text-purple-100/85 sm:text-lg">
              Discover verified pre-owned electronics, furniture, books, and fashion from real
              people in your city—backed by admin moderation, Stripe checkout, and our AI
              shopping assistant.
            </p>
            <div className="animate-fade-up-delay-3 flex flex-wrap gap-3 pt-2">
              <Link href="/listings">
                <Button
                  size="lg"
                  className="bg-white font-semibold text-purple-950 transition-transform hover:scale-[1.02] hover:bg-purple-50"
                >
                  Explore Listings
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </Link>
              <Link href="/become-seller">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/30 bg-white/10 text-white transition-transform hover:scale-[1.02] hover:bg-white/20"
                >
                  Start Selling
                </Button>
              </Link>
            </div>
          </div>

          <div className="animate-float-slow relative mx-auto w-full max-w-lg">
            <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur-md">
              <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-violet-950/60">
                <div
                  className="flex h-full transition-transform duration-700 ease-out"
                  style={{ transform: `translateX(-${activeSlide * 100}%)` }}
                >
                  {BANNER_SLIDES.map((slide) => (
                    <div key={slide.src} className="relative h-full w-full shrink-0">
                      <Image
                        src={slide.src}
                        alt={slide.alt}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 512px"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-violet-950/85 via-transparent to-transparent" />
                      <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-2">
                        <div>
                          <span className="inline-block rounded-full bg-purple-500/80 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-white uppercase backdrop-blur-sm">
                            {slide.tag}
                          </span>
                          <p className="mt-1 text-sm font-semibold text-white drop-shadow">
                            {slide.caption}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  aria-label="Previous slide"
                  onClick={() =>
                    setActiveSlide(
                      (prev) => (prev - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length
                    )
                  }
                  className="absolute top-1/2 left-2.5 -translate-y-1/2 rounded-full bg-black/40 p-1.5 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100 hover:bg-black/65"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next slide"
                  onClick={() => setActiveSlide((prev) => (prev + 1) % BANNER_SLIDES.length)}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full bg-black/40 p-1.5 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100 hover:bg-black/65"
                >
                  <ChevronRight className="size-4" />
                </button>

                <div className="absolute right-4 bottom-4 flex gap-1.5">
                  {BANNER_SLIDES.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Go to slide ${idx + 1}`}
                      onClick={() => setActiveSlide(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        activeSlide === idx ? "w-5 bg-white" : "w-1.5 bg-white/45"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs text-purple-100">
                <div className="rounded-xl bg-white/10 p-2.5 transition-transform hover:-translate-y-0.5 hover:bg-white/15">
                  <p className="font-bold text-white">Verified</p>
                  <p className="text-[11px] text-purple-200">NID Sellers</p>
                </div>
                <div className="rounded-xl bg-white/10 p-2.5 transition-transform hover:-translate-y-0.5 hover:bg-white/15">
                  <p className="font-bold text-white">Stripe</p>
                  <p className="text-[11px] text-purple-200">Secure Pay</p>
                </div>
                <div className="rounded-xl bg-white/10 p-2.5 transition-transform hover:-translate-y-0.5 hover:bg-white/15">
                  <p className="font-bold text-white">Gemini AI</p>
                  <p className="text-[11px] text-purple-200">Smart Search</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <Reveal>
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Browse by Category
            </p>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Popular Categories</h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            All Categories <ArrowRight className="size-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-28 rounded-2xl" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-10 text-center">
              <Layers className="mb-2 size-8 text-muted-foreground" />
              <p className="font-medium">No categories available yet</p>
              <p className="text-sm text-muted-foreground">
                Categories added by the admin will appear here automatically.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link key={cat._id} href={`/listings?categoryId=${cat._id}`}>
                <Card className="group h-full overflow-hidden border-border/80 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                      {cat.image ? (
                        <Image
                          src={cat.image}
                          alt={cat.name}
                          fill
                          sizes="64px"
                          className="object-cover transition group-hover:scale-105"
                        />
                      ) : (
                        <div className="bg-purple-gradient flex size-full items-center justify-center text-white">
                          <Layers className="size-6" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold group-hover:text-primary">
                        {cat.name}
                      </h3>
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        {cat.description || "Explore curated listings"}
                      </p>
                      <p className="mt-1 text-xs font-medium text-primary">
                        {cat.listingCount ?? 0} active listings
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
      </Reveal>

      {/* Featured Listings */}
      <Reveal delayMs={80}>
      <section className="border-y bg-muted/30 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                Handpicked Deals
              </p>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">Featured Listings</h2>
            </div>
            <Link
              href="/listings"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View All Listings <ArrowRight className="size-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="h-80 rounded-2xl" />
              ))}
            </div>
          ) : featuredListings.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Store className="mb-3 size-9 text-muted-foreground" />
                <p className="text-base font-semibold">No approved listings yet</p>
                <p className="mt-1 max-w-md text-sm text-muted-foreground">
                  Once sellers publish listings and an admin approves them, they will appear here
                  live from MongoDB.
                </p>
                <Link href="/become-seller" className="mt-4">
                  <Button className="bg-purple-gradient text-white">Become a Seller</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredListings.map((listing) => (
                <ListingCard
                  key={listing._id}
                  listing={listing}
                  isWishlisted={wishlistIds.has(listing._id)}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          )}
        </div>
      </section>
      </Reveal>

      {/* How It Works */}
      <Reveal delayMs={80}>
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Simple &amp; Transparent
          </p>
          <h2 className="font-display text-2xl font-bold sm:text-3xl">How Bechedaw Works</h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon
            return (
              <Card key={item.step} className="relative border-border/80">
                <CardContent className="space-y-3 p-6">
                  <div className="flex items-center justify-between">
                    <div className="bg-purple-gradient flex size-11 items-center justify-center rounded-xl text-white">
                      <Icon className="size-5" />
                    </div>
                    <span className="font-mono text-2xl font-bold text-primary/25">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>
      </Reveal>

      {/* Why Choose Bechedaw */}
      <Reveal delayMs={80}>
      <section className="border-t bg-muted/30 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Built for Trust
            </p>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Why Choose Bechedaw.com?
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE.map((feature) => {
              const Icon = feature.icon
              return (
                <Card key={feature.title} className="border-border/80">
                  <CardContent className="flex gap-4 p-6">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                      <Icon className="size-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-semibold">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">{feature.desc}</p>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <div className="bg-purple-gradient animate-soft-glow mt-12 flex flex-col items-center justify-between gap-6 rounded-3xl p-8 text-white shadow-xl transition-transform duration-300 hover:-translate-y-0.5 sm:flex-row sm:p-10">
            <div className="space-y-2 text-center sm:text-left">
              <h3 className="font-display text-2xl font-bold">
                Have items ready to sell in your community?
              </h3>
              <p className="max-w-xl text-sm text-purple-100">
                Join verified sellers on Bechedaw.com and reach buyers across Dhaka, Chattogram,
                Sylhet, and beyond.
              </p>
            </div>
            <Link href="/register">
              <Button size="lg" className="bg-white font-semibold text-purple-950 hover:bg-purple-50">
                Create Seller Account
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
      </Reveal>
    </div>
  )
}
