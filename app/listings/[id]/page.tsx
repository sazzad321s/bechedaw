"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  Heart,
  Loader2,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Tag,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { useSession } from "@/lib/auth-client"
import {
  addToWishlist,
  createOrderAndCheckout,
  fetchListingById,
  fetchWishlist,
  removeFromWishlist,
} from "@/lib/api/marketplace"
import type { Listing } from "@/types/marketplace"

export default function ListingDetailsPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { data: session } = useSession()

  const [listing, setListing] = React.useState<Listing | null>(null)
  const [selectedImage, setSelectedImage] = React.useState(0)
  const [isWishlisted, setIsWishlisted] = React.useState(false)
  const [loading, setLoading] = React.useState(true)
  const [buyOpen, setBuyOpen] = React.useState(false)
  const [submittingOrder, setSubmittingOrder] = React.useState(false)

  const [fullName, setFullName] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [address, setAddress] = React.useState("")
  const [city, setCity] = React.useState("")

  React.useEffect(() => {
    if (!params.id) return
    setLoading(true)
    fetchListingById(params.id, true)
      .then((data) => {
        setListing(data)
      })
      .catch(() => setListing(null))
      .finally(() => setLoading(false))
  }, [params.id])

  React.useEffect(() => {
    if (session?.user) {
      setFullName(session.user.name || "")
      const u = session.user as typeof session.user & { phone?: string; address?: string }
      if (u.phone) setPhone(u.phone)
      if (u.address) setAddress(u.address)

      fetchWishlist()
        .then((items) => setIsWishlisted(items.some((i) => i._id === params.id)))
        .catch(() => {})
    }
  }, [session?.user, params.id])

  async function handleToggleWishlist() {
    if (!session?.user) {
      router.push("/login")
      return
    }
    if (!listing) return
    try {
      if (isWishlisted) {
        await removeFromWishlist(listing._id)
        setIsWishlisted(false)
        toast.add({ title: "Removed from wishlist", type: "success" })
      } else {
        await addToWishlist(listing._id)
        setIsWishlisted(true)
        toast.add({ title: "Saved to wishlist", type: "success" })
      }
    } catch (err) {
      toast.add({
        title: "Wishlist error",
        description: err instanceof Error ? err.message : "Failed",
        type: "error",
      })
    }
  }

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!listing) return
    setSubmittingOrder(true)
    try {
      const res = await createOrderAndCheckout({
        listingId: listing._id,
        shippingAddress: { fullName, phone, address, city },
      })
      window.location.href = res.checkoutUrl
    } catch (err) {
      toast.add({
        title: "Checkout failed",
        description: err instanceof Error ? err.message : "Could not start Stripe checkout",
        type: "error",
      })
      setSubmittingOrder(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Skeleton className="h-[480px] rounded-3xl" />
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">Listing Not Found</h1>
        <p className="mt-2 text-muted-foreground">
          This listing may have been removed or is not publicly available.
        </p>
        <Link href="/listings" className="mt-6 inline-block">
          <Button className="bg-purple-gradient text-white">Back to Listings</Button>
        </Link>
      </div>
    )
  }

  const images =
    listing.images && listing.images.length > 0
      ? listing.images
      : ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80"]
  const isAvailable = listing.status === "approved" || listing.status === "active"
  const isOwnListing = session?.user?.id === listing.sellerId

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/listings"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to Listings
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Images */}
        <div className="space-y-3 lg:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border bg-muted">
            <Image
              src={images[selectedImage] || images[0]}
              alt={listing.title}
              fill
              priority
              className="object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`relative size-20 shrink-0 overflow-hidden rounded-xl border-2 ${
                    selectedImage === i ? "border-primary" : "border-transparent"
                  }`}
                >
                  <Image src={img} alt={`${listing.title} ${i + 1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Buy Box */}
        <div className="space-y-6 lg:col-span-5">
          <Card className="border-border/80">
            <CardContent className="space-y-5 p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="gap-1">
                  <Tag className="size-3" /> {listing.categoryName || "Marketplace"}
                </Badge>
                <Badge variant="outline" className="capitalize">
                  {listing.condition}
                </Badge>
                {listing.status === "sold" && (
                  <Badge variant="destructive">Sold Out</Badge>
                )}
              </div>

              <h1 className="font-display text-2xl font-bold sm:text-3xl">{listing.title}</h1>

              <div className="flex items-baseline justify-between">
                <p className="text-3xl font-bold text-primary">
                  ৳{Number(listing.price).toLocaleString()}
                </p>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Eye className="size-4" /> {listing.views} views
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="size-4 text-primary" />
                <span>{listing.location}</span>
              </div>

              <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                {listing.description}
              </p>

              <div className="flex gap-3 pt-2">
                <Button
                  size="lg"
                  disabled={!isAvailable || isOwnListing}
                  onClick={() => {
                    if (!session?.user) {
                      router.push(`/login?redirect=/listings/${listing._id}`)
                      return
                    }
                    setBuyOpen(true)
                  }}
                  className="bg-purple-gradient flex-1 text-white"
                >
                  <ShoppingBag className="mr-2 size-4" />
                  {isOwnListing
                    ? "Your Listing"
                    : isAvailable
                      ? "Buy Now with Stripe"
                      : "Unavailable"}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={handleToggleWishlist}
                  aria-label="Toggle Wishlist"
                >
                  <Heart className={`size-5 ${isWishlisted ? "fill-primary text-primary" : ""}`} />
                </Button>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 shrink-0 text-primary" />
                <span>
                  Protected by Bechedaw.com server-verified Stripe Checkout. Price is verified
                  directly from our database.
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="bg-purple-gradient flex size-12 shrink-0 items-center justify-center rounded-full text-white">
                <Store className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {listing.sellerBusinessName || listing.sellerName || "Verified Seller"}
                </p>
                <p className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="size-3.5" /> Approved Community Seller
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Reviews */}
      <Card className="mt-10 border-border/80">
        <CardHeader>
          <CardTitle className="font-display text-xl">Buyer Reviews</CardTitle>
        </CardHeader>
        <CardContent>
          {!listing.reviews || listing.reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No reviews yet. Buyers can leave a verified review after delivery.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {listing.reviews.map((rev) => (
                <div key={rev._id} className="rounded-2xl border bg-muted/20 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-sm font-semibold">{rev.reviewerName || "Buyer"}</p>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="size-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Shipping & Checkout Dialog */}
      <Dialog open={buyOpen} onOpenChange={setBuyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Shipping Details</DialogTitle>
            <DialogDescription>
              Enter your delivery address to proceed to Stripe Checkout for{" "}
              <strong>৳{Number(listing.price).toLocaleString()}</strong>.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCheckoutSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 17..."
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Dhaka, Chattogram, Sylhet..."
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="address">Full Street Address</Label>
              <Input
                id="address"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Area"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setBuyOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submittingOrder}
                className="bg-purple-gradient text-white"
              >
                {submittingOrder && <Loader2 className="mr-2 size-4 animate-spin" />}
                Proceed to Stripe Checkout
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
