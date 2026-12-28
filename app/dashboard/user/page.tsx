"use client"

import * as React from "react"
import Link from "next/link"
import { Heart, Package, ShoppingBag, Star, Wallet } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { fetchUserDashboardAnalytics } from "@/lib/api/marketplace"
import type { Order } from "@/types/marketplace"

export default function UserDashboardOverview() {
  const [data, setData] = React.useState<{
    stats: {
      totalOrders: number
      totalSpent: number
      pendingOrders: number
      deliveredOrders: number
      wishlistCount: number
    }
    recentOrders: Order[]
    recentReviews: Array<{
      _id: string
      rating: number
      comment: string
      createdAt: string
      listingTitle: string
    }>
  } | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchUserDashboardAnalytics()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
      </div>
    )
  }

  const stats = data?.stats ?? {
    totalOrders: 0,
    totalSpent: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    wishlistCount: 0,
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/80">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Total Orders</p>
              <p className="mt-1 text-2xl font-bold">{stats.totalOrders}</p>
            </div>
            <div className="bg-purple-gradient flex size-11 items-center justify-center rounded-xl text-white">
              <Package className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Total Spent</p>
              <p className="mt-1 text-2xl font-bold">
                ৳{Number(stats.totalSpent).toLocaleString()}
              </p>
            </div>
            <div className="bg-purple-gradient flex size-11 items-center justify-center rounded-xl text-white">
              <Wallet className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Saved Wishlist</p>
              <p className="mt-1 text-2xl font-bold">{stats.wishlistCount}</p>
            </div>
            <div className="bg-purple-gradient flex size-11 items-center justify-center rounded-xl text-white">
              <Heart className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Orders</CardTitle>
            <Link href="/dashboard/user/orders" className="text-xs text-primary hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {!data?.recentOrders?.length ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                <ShoppingBag className="mx-auto mb-2 size-8 opacity-50" />
                No orders yet.{" "}
                <Link href="/listings" className="text-primary hover:underline">
                  Explore listings
                </Link>
              </div>
            ) : (
              data.recentOrders.map((o) => (
                <Link
                  key={o._id}
                  href={`/dashboard/user/orders/${o._id}`}
                  className="flex items-center justify-between rounded-xl border p-3 transition hover:border-primary/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {o.listingSnapshot?.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      ৳{Number(o.amount).toLocaleString()} • {o.sellerName || "Seller"}
                    </p>
                  </div>
                  <Badge variant="secondary" className="capitalize">
                    {o.status}
                  </Badge>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Reviews</CardTitle>
            <Link href="/dashboard/user/reviews" className="text-xs text-primary hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {!data?.recentReviews?.length ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                You haven&apos;t submitted any reviews yet.
              </div>
            ) : (
              data.recentReviews.map((r) => (
                <div key={r._id} className="rounded-xl border p-3">
                  <div className="flex items-center justify-between">
                    <p className="truncate text-sm font-semibold">{r.listingTitle}</p>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-500">
                      <Star className="size-3.5 fill-current" /> {r.rating}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{r.comment}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
