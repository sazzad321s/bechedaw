"use client"

import * as React from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { DollarSign, Package, ShoppingBag, Store, Users } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { fetchAdminDashboardAnalytics } from "@/lib/api/marketplace"

export default function AdminDashboardOverview() {
  const [data, setData] = React.useState<Awaited<
    ReturnType<typeof fetchAdminDashboardAnalytics>
  > | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchAdminDashboardAnalytics()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    )
  }

  const stats = data?.stats ?? {
    totalUsers: 0,
    totalSellers: 0,
    approvedSellers: 0,
    pendingSellers: 0,
    pendingApplications: 0,
    totalListings: 0,
    totalOrders: 0,
    totalRevenue: 0,
    paidOrders: 0,
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Total Users</p>
              <Users className="size-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{stats.totalUsers}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Sellers</p>
              <Store className="size-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{stats.approvedSellers}</p>
            <p className="text-[11px] text-muted-foreground">
              {stats.pendingApplications} pending apps
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Total Listings</p>
              <ShoppingBag className="size-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{stats.totalListings}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Total Orders</p>
              <Package className="size-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{stats.totalOrders}</p>
            <p className="text-[11px] text-muted-foreground">{stats.paidOrders} paid</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Total Revenue</p>
              <DollarSign className="size-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">
              ৳{Number(stats.totalRevenue).toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly Order Trends</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {data?.monthlyOrders?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.monthlyOrders}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="orders" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="pt-24 text-center text-sm text-muted-foreground">
                No order trend data yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly Listing Trends</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {data?.monthlyListings?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.monthlyListings}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="listings" fill="#a855f7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="pt-24 text-center text-sm text-muted-foreground">
                No listing trend data yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
