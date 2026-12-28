"use client"

import * as React from "react"
import Link from "next/link"
import { Heart } from "lucide-react"

import { ListingCard } from "@/components/listing-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { fetchWishlist, removeFromWishlist } from "@/lib/api/marketplace"
import type { Listing } from "@/types/marketplace"

export default function UserWishlistPage() {
  const [items, setItems] = React.useState<Listing[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchWishlist()
      .then(setItems)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  async function handleRemove(id: string) {
    try {
      const updated = await removeFromWishlist(id)
      setItems(updated)
      toast.add({ title: "Removed from wishlist", type: "success" })
    } catch (err) {
      toast.add({
        title: "Failed",
        description: err instanceof Error ? err.message : "Could not remove",
        type: "error",
      })
    }
  }

  if (loading) return <Skeleton className="h-64 rounded-2xl" />

  if (items.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-14 text-center">
          <Heart className="mb-3 size-10 text-muted-foreground" />
          <p className="font-semibold">Your wishlist is empty</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Save listings you like while browsing so you can find them easily later.
          </p>
          <Link href="/listings" className="mt-4">
            <Button className="bg-purple-gradient text-white">Browse Listings</Button>
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <ListingCard
          key={item._id}
          listing={item}
          isWishlisted
          onToggleWishlist={handleRemove}
        />
      ))}
    </div>
  )
}
