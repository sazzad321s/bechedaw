"use client"

import * as React from "react"
import Link from "next/link"
import { CheckCircle2, CreditCard, ExternalLink, Loader2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import {
  fetchMyOrders,
  retryOrderPayment,
  updateOrderStatus,
} from "@/lib/api/marketplace"
import type { Order } from "@/types/marketplace"

export default function UserOrdersPage() {
  const [orders, setOrders] = React.useState<Order[]>([])
  const [loading, setLoading] = React.useState(true)
  const [busyId, setBusyId] = React.useState<string | null>(null)

  const load = React.useCallback(() => {
    setLoading(true)
    fetchMyOrders()
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  async function handleMarkDelivered(id: string) {
    setBusyId(id)
    try {
      await updateOrderStatus(id, "delivered")
      toast.add({ title: "Order marked as delivered!", type: "success" })
      load()
    } catch (err) {
      toast.add({
        title: "Action failed",
        description: err instanceof Error ? err.message : "Failed",
        type: "error",
      })
    } finally {
      setBusyId(null)
    }
  }

  async function handleRetryPay(id: string) {
    setBusyId(id)
    try {
      const res = await retryOrderPayment(id)
      window.location.href = res.checkoutUrl
    } catch (err) {
      toast.add({
        title: "Payment retry failed",
        description: err instanceof Error ? err.message : "Failed",
        type: "error",
      })
      setBusyId(null)
    }
  }

  if (loading) {
    return <Skeleton className="h-64 rounded-2xl" />
  }

  return (
    <Card className="border-border/80">
      <CardHeader>
        <CardTitle>My Orders</CardTitle>
      </CardHeader>
      <CardContent>
        {orders.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground">
            No orders found.{" "}
            <Link href="/listings" className="text-primary hover:underline">
              Browse listings
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <p className="font-semibold">{order.listingSnapshot?.title}</p>
                  <p className="text-xs text-muted-foreground">
                    Order #{order._id.slice(-6).toUpperCase()} • Seller:{" "}
                    {order.sellerName || "Seller"} •{" "}
                    <strong>৳{Number(order.amount).toLocaleString()}</strong>
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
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

                <div className="flex flex-wrap gap-2">
                  {order.paymentStatus === "unpaid" && order.status === "pending" && (
                    <Button
                      size="sm"
                      disabled={busyId === order._id}
                      onClick={() => handleRetryPay(order._id)}
                      className="bg-purple-gradient text-white"
                    >
                      {busyId === order._id ? (
                        <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                      ) : (
                        <CreditCard className="mr-1.5 size-3.5" />
                      )}
                      Pay Now
                    </Button>
                  )}
                  {order.status === "shipped" && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === order._id}
                      onClick={() => handleMarkDelivered(order._id)}
                    >
                      <CheckCircle2 className="mr-1.5 size-3.5 text-emerald-500" />
                      Mark Delivered
                    </Button>
                  )}
                  <Link href={`/dashboard/user/orders/${order._id}`}>
                    <Button size="sm" variant="outline">
                      Details <ExternalLink className="ml-1.5 size-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
