"use client"

import * as React from "react"
import { Loader2, Truck } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { fetchSellerSales, updateOrderStatus } from "@/lib/api/marketplace"
import type { Order } from "@/types/marketplace"

export default function SellerSalesPage() {
  const [sales, setSales] = React.useState<Order[]>([])
  const [loading, setLoading] = React.useState(true)
  const [busyId, setBusyId] = React.useState<string | null>(null)

  const load = React.useCallback(() => {
    setLoading(true)
    fetchSellerSales()
      .then(setSales)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  async function handleShip(orderId: string) {
    setBusyId(orderId)
    try {
      await updateOrderStatus(orderId, "shipped")
      toast.add({ title: "Order marked as shipped!", type: "success" })
      load()
    } catch (err) {
      toast.add({
        title: "Failed",
        description: err instanceof Error ? err.message : "Could not update order",
        type: "error",
      })
    } finally {
      setBusyId(null)
    }
  }

  if (loading) return <Skeleton className="h-64 rounded-2xl" />

  return (
    <Card>
      <CardHeader>
        <CardTitle>My Sales</CardTitle>
      </CardHeader>
      <CardContent>
        {sales.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            You have no sales orders yet.
          </p>
        ) : (
          <div className="space-y-4">
            {sales.map((order) => (
              <div
                key={order._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <p className="font-semibold">{order.listingSnapshot?.title}</p>
                  <p className="text-xs text-muted-foreground">
                    Buyer: {order.buyerName} ({order.buyerEmail}) •{" "}
                    <strong>৳{Number(order.amount).toLocaleString()}</strong>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Ship to: {order.shippingAddress?.fullName}, {order.shippingAddress?.address},{" "}
                    {order.shippingAddress?.city} ({order.shippingAddress?.phone})
                  </p>
                  <div className="flex gap-2 pt-1">
                    <Badge variant="secondary" className="capitalize">
                      Order: {order.status}
                    </Badge>
                    <Badge
                      variant={order.paymentStatus === "paid" ? "default" : "outline"}
                      className="capitalize"
                    >
                      Payment: {order.paymentStatus}
                    </Badge>
                  </div>
                </div>

                {order.status === "confirmed" && order.paymentStatus === "paid" && (
                  <Button
                    size="sm"
                    disabled={busyId === order._id}
                    onClick={() => handleShip(order._id)}
                    className="bg-purple-gradient text-white"
                  >
                    {busyId === order._id ? (
                      <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                    ) : (
                      <Truck className="mr-1.5 size-3.5" />
                    )}
                    Mark as Shipped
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
