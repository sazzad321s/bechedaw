"use client"

import * as React from "react"
import { RotateCcw, Search } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { adminFetchAllOrders, updateOrderStatus } from "@/lib/api/marketplace"
import type { Order } from "@/types/marketplace"

export default function AdminManageOrdersPage() {
  const [orders, setOrders] = React.useState<Order[]>([])
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [loading, setLoading] = React.useState(true)

  const load = React.useCallback(() => {
    setLoading(true)
    adminFetchAllOrders({ search, status })
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [search, status])

  React.useEffect(() => {
    load()
  }, [load])

  async function handleRefund(id: string) {
    if (!window.confirm("Mark this paid order as refunded?")) return
    try {
      await updateOrderStatus(id, "refunded")
      toast.add({ title: "Order marked as refunded", type: "success" })
      load()
    } catch (err) {
      toast.add({
        title: "Refund failed",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      })
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>Manage Orders</CardTitle>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Order ID or item title..."
              className="h-9 pl-9"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-64 rounded-xl" />
        ) : orders.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No orders found.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div
                key={o._id}
                className="flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <p className="font-semibold">
                    #{o._id.slice(-6).toUpperCase()} — {o.listingSnapshot?.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Buyer: {o.buyerName} ({o.buyerEmail}) • Seller: {o.sellerName} •{" "}
                    <strong>৳{Number(o.amount).toLocaleString()}</strong>
                  </p>
                  <div className="flex gap-1.5 pt-1">
                    <Badge variant="secondary" className="capitalize">
                      {o.status}
                    </Badge>
                    <Badge
                      variant={o.paymentStatus === "paid" ? "default" : "outline"}
                      className="capitalize"
                    >
                      {o.paymentStatus}
                    </Badge>
                  </div>
                </div>

                {o.paymentStatus === "paid" && o.status !== "refunded" && (
                  <Button size="sm" variant="outline" onClick={() => handleRefund(o._id)}>
                    <RotateCcw className="mr-1.5 size-3.5" /> Refund
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
