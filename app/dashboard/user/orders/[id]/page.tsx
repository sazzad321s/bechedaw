"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  Printer,
  Star,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import {
  fetchOrderById,
  retryOrderPayment,
  submitReview,
  updateOrderStatus,
} from "@/lib/api/marketplace"
import type { Order } from "@/types/marketplace"

const TIMELINE = ["pending", "confirmed", "shipped", "delivered"]

export default function UserOrderDetailsPage() {
  const params = useParams<{ id: string }>()
  const [order, setOrder] = React.useState<Order | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [busy, setBusy] = React.useState(false)

  const [rating, setRating] = React.useState(5)
  const [comment, setComment] = React.useState("")
  const [submittingReview, setSubmittingReview] = React.useState(false)

  const load = React.useCallback(() => {
    if (!params.id) return
    setLoading(true)
    fetchOrderById(params.id)
      .then(setOrder)
      .catch(() => setOrder(null))
      .finally(() => setLoading(false))
  }, [params.id])

  React.useEffect(() => {
    load()
  }, [load])

  async function handleMarkDelivered() {
    if (!order) return
    setBusy(true)
    try {
      await updateOrderStatus(order._id, "delivered")
      toast.add({ title: "Delivery confirmed!", type: "success" })
      load()
    } catch (err) {
      toast.add({
        title: "Failed",
        description: err instanceof Error ? err.message : "Could not update",
        type: "error",
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleRetryPay() {
    if (!order) return
    setBusy(true)
    try {
      const res = await retryOrderPayment(order._id)
      window.location.href = res.checkoutUrl
    } catch (err) {
      toast.add({
        title: "Payment error",
        description: err instanceof Error ? err.message : "Could not start checkout",
        type: "error",
      })
      setBusy(false)
    }
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!order) return
    setSubmittingReview(true)
    try {
      await submitReview({ orderId: order._id, rating, comment })
      toast.add({ title: "Review submitted!", type: "success" })
      setComment("")
      load()
    } catch (err) {
      toast.add({
        title: "Review failed",
        description: err instanceof Error ? err.message : "Could not submit review",
        type: "error",
      })
    } finally {
      setSubmittingReview(false)
    }
  }

  if (loading) return <Skeleton className="h-80 rounded-2xl" />

  if (!order) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="font-semibold">Order not found</p>
          <Link href="/dashboard/user/orders" className="mt-3 inline-block text-sm text-primary">
            Back to My Orders
          </Link>
        </CardContent>
      </Card>
    )
  }

  const currentIdx = TIMELINE.indexOf(order.status)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/dashboard/user/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back to Orders
        </Link>
        {order.paymentStatus === "paid" && (
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="mr-1.5 size-4" /> Print Receipt
          </Button>
        )}
      </div>

      <Card className="border-border/80">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Order #{order._id.slice(-8).toUpperCase()}</CardTitle>
            <div className="flex gap-2">
              <Badge variant="secondary" className="capitalize">
                {order.status}
              </Badge>
              <Badge
                variant={order.paymentStatus === "paid" ? "default" : "outline"}
                className="capitalize"
              >
                {order.paymentStatus}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Timeline */}
          {currentIdx >= 0 && (
            <div className="grid grid-cols-4 gap-2">
              {TIMELINE.map((step, idx) => (
                <div
                  key={step}
                  className={`rounded-xl border p-2.5 text-center text-xs font-medium capitalize ${
                    idx <= currentIdx
                      ? "border-primary bg-accent text-accent-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {step}
                </div>
              ))}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border p-4 text-sm">
              <p className="mb-1 text-xs font-semibold text-muted-foreground uppercase">Item</p>
              <p className="font-semibold">{order.listingSnapshot?.title}</p>
              <p className="mt-1 text-lg font-bold text-primary">
                ৳{Number(order.amount).toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border p-4 text-sm">
              <p className="mb-1 text-xs font-semibold text-muted-foreground uppercase">
                Seller &amp; Shipping
              </p>
              <p className="font-semibold">{order.sellerName || "Seller"}</p>
              <p className="text-xs text-muted-foreground">
                {order.shippingAddress?.fullName} • {order.shippingAddress?.phone}
              </p>
              <p className="text-xs text-muted-foreground">
                {order.shippingAddress?.address}, {order.shippingAddress?.city}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {order.paymentStatus === "unpaid" && order.status === "pending" && (
              <Button
                onClick={handleRetryPay}
                disabled={busy}
                className="bg-purple-gradient text-white"
              >
                {busy ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <CreditCard className="mr-2 size-4" />
                )}
                Pay Now with Stripe
              </Button>
            )}
            {order.status === "shipped" && (
              <Button onClick={handleMarkDelivered} disabled={busy} className="bg-purple-gradient text-white">
                <CheckCircle2 className="mr-2 size-4" /> Confirm Delivery
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Review Section */}
      {order.status === "delivered" && (
        <Card className="border-border/80">
          <CardHeader>
            <CardTitle className="text-base">
              {order.review ? "Your Submitted Review" : "Leave a Review"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {order.review ? (
              <div className="space-y-2">
                <div className="flex gap-1 text-amber-500">
                  {Array.from({ length: order.review.rating }).map((_, i) => (
                    <Star key={i} className="size-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">{order.review.comment}</p>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Rating (1–5)</Label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setRating(num)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm ${
                          rating === num ? "border-primary bg-accent font-semibold" : ""
                        }`}
                      >
                        {num} <Star className="size-3.5 fill-amber-500 text-amber-500" />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rev-comment">Comment</Label>
                  <Textarea
                    id="rev-comment"
                    required
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience with the product and seller..."
                  />
                </div>
                <Button
                  type="submit"
                  disabled={submittingReview}
                  className="bg-purple-gradient text-white"
                >
                  {submittingReview && <Loader2 className="mr-2 size-4 animate-spin" />}
                  Submit Review
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
