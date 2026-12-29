"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { Eye, Heart, MapPin, Tag } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import type { Listing } from "@/types/marketplace"

interface ListingCardProps {
  listing: Listing
  isWishlisted?: boolean
  onToggleWishlist?: (listingId: string) => void
}

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
}

export function ListingCard({
  listing,
  isWishlisted = false,
  onToggleWishlist,
}: ListingCardProps) {
  const imageUrl =
    listing.images?.[0] ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80"

  return (
    <Card className="group flex h-full flex-col overflow-hidden border-border/80 bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-purple-500/10">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <Image
          src={imageUrl}
          alt={listing.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {listing.isFeatured && (
            <Badge className="bg-purple-gradient border-0 text-white shadow-sm">
              Featured
            </Badge>
          )}
          <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm">
            {CONDITION_LABELS[listing.condition] ?? listing.condition}
          </Badge>
        </div>
        {onToggleWishlist && (
          <button
            type="button"
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            onClick={(e) => {
              e.preventDefault()
              onToggleWishlist(listing._id)
            }}
            className="absolute top-3 right-3 inline-flex size-8 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur-sm transition hover:scale-105"
          >
            <Heart
              className={`size-4 ${isWishlisted ? "fill-primary text-primary" : ""}`}
            />
          </button>
        )}
      </div>

      <CardContent className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 truncate font-medium text-primary">
            <Tag className="size-3.5 shrink-0" />
            {listing.categoryName || "Marketplace"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Eye className="size-3.5" />
            {listing.views ?? 0}
          </span>
        </div>

        <Link
          href={`/listings/${listing._id}`}
          className="line-clamp-1 text-base font-semibold transition-colors hover:text-primary"
        >
          {listing.title}
        </Link>

        <p className="line-clamp-2 flex-1 text-xs leading-relaxed text-muted-foreground">
          {listing.description}
        </p>

        <div className="mt-2 flex items-baseline justify-between gap-2">
          <p className="text-lg font-bold text-foreground">
            ৳{Number(listing.price || 0).toLocaleString()}
          </p>
          <span className="inline-flex items-center gap-1 truncate text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0 text-primary" />
            {listing.location}
          </span>
        </div>
      </CardContent>

      <CardFooter className="border-t bg-muted/20 p-3">
        <Link href={`/listings/${listing._id}`} className="w-full">
          <Button
            variant="outline"
            size="sm"
            className="w-full border-primary/30 font-medium hover:bg-primary hover:text-primary-foreground"
          >
            View Details
          </Button>
        </Link>
      </CardFooter>
    </Card>
  )
}
