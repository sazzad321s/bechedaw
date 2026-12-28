"use client"

import * as React from "react"
import Link from "next/link"
import {
  Clock,
  DollarSign,
  PackageCheck,
  PlusCircle,
  ShieldAlert,
  Store,
  Truck,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useSession } from "@/lib/auth-client"
import { fetchSellerDashboardAnalytics } from "@/lib/api/marketplace"
import type { Order } from "@/types/marketplace"

export default function SellerDashboardOverview() {
  const { data: session, isPending } = useSession()
  const user = session?.user as
    | (NonNullable<typeof session>["user"] & { role?: string; sellerStatus?: string })
    | undefined

  const isApproved =
    user?.role === "admin" || (user?.role === "seller" && user?.sellerStatus === "approved")

  const [data, setData] = React.useState<{
    stats: {
      totalListings: number
      activeListings: number
      pendingListings: number
      soldListings: number
      totalViews: number
      totalOrders: number
      totalRevenue: number
      pendingShipments: number
    }
    monthlySales: Array<{ month: string; revenue: number; orders: number }>
    recentOrders: Order[]
  } | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    if (isPending) return
    if (!isApproved) {
      setLoading(false)
      return
    }
    fetchSellerDashboardAnalytics()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [isPending, isApproved])

  if (isPending || loading) {
    return <Skeleton className="h-72 rounded-2xl" />
  }

  if (!isApproved) {
    const rejected = user?.sellerStatus === "rejected"
    return (
      <Card className="border-amber-500/30">
        <CardContent className="flex flex-col items-center space-y-4 p-10 text-center">
          {rejected ? (
            <ShieldAlert className="size-12 text-destructive" />
          ) : (
            <Clock className="size-12 text-amber-500" />
          )}
          <h2 className="font-display text-2xl font-bold">
            {rejected ? "Seller Application Rejected" : "Seller Approval Pending"}
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            {rejected
              ? "Your seller application was not approved. You can submit an updated application from the Become a Seller page."
              : "Your seller account is currently pending admin approval. Once approved, you will unlock listing creation and full seller analytics."}
          </p>
          <div className="flex gap-3">
            <Link href="/become-seller">
              <Button className="bg-purple-gradient text-white">View Application Status</Button>
            </Link>
            <Link href="/listings">
              <Button variant="outline">Browse Marketplace</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    )
  }

  const stats = data?.stats ?? {
    totalListings: 0,
    activeListings: 0,
    pendingListings: 0,
    soldListings: 0,
    totalViews: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingShipments: 0,
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">Total Revenue</p>
              <p className="mt-1 text-2xl font-bold">
                ৳{Number(stats.totalRevenue).toLocaleString()}
              </p>
            </div>
            <div className="bg-purple-gradient flex size-10 items-center justify-center rounded-xl text-white">
              <DollarSign className="size-5" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">Total Listings</p>
              <p className="mt-1 text-2xl font-bold">{stats.totalListings}</p>
              <p className="text-[11px] text-muted-foreground">
                {stats.activeListings} active • {stats.pendingListings} pending
              </p>
            </div>
            <div className="bg-purple-gradient flex size-10 items-center justify-center rounded-xl text-white">
              <Store className="size-5" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">Orders Received</p>
              <p className="mt-1 text-2xl font-bold">{stats.totalOrders}</p>
              <p className="text-[11px] text-muted-foreground">{stats.soldListings} sold</p>
            </div>
            <div className="bg-purple-gradient flex size-10 items-center justify-center rounded-xl text-white">
              <PackageCheck className="size-5" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">Pending Shipments</p>
              <p className="mt-1 text-2xl font-bold">{stats.pendingShipments}</p>
            </div>
            <div className="bg-purple-gradient flex size-10 items-center justify-center rounded-xl text-white">
              <Truck className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Link href="/dashboard/seller/listings/create">
          <Button className="bg-purple-gradient text-white">
            <PlusCircle className="mr-2 size-4" /> Create New Listing
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Recent Orders Received</CardTitle>
          <Link href="/dashboard/seller/sales" className="text-xs text-primary hover:underline">
            Manage Sales
          </Link>
        </CardHeader>
        <CardContent className="space-y-3">
          {!data?.recentOrders?.length ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No orders received yet.
            </p>
          ) : (
            data.recentOrders.map((o) => (
              <div
                key={o._id}
                className="flex items-center justify-between rounded-xl border p-3"
              >
                <div>
                  <p className="text-sm font-semibold">{o.listingSnapshot?.title}</p>
                  <p className="text-xs text-muted-foreground">
                    Buyer: {o.buyerName || "Customer"} • ৳{Number(o.amount).toLocaleString()}
                  </p>
                </div>
                <Badge variant="secondary" className="capitalize">
                  {o.status}
                </Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
