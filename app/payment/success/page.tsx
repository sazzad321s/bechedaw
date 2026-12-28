"use client"

import * as React from "react"
import { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { AlertCircle, CheckCircle2, Loader2, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { verifyStripePayment } from "@/lib/api/marketplace"
import type { Order } from "@/types/marketplace"

function PaymentSuccessContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")
  const orderId = searchParams.get("order_id")

  const [status, setStatus] = React.useState<"verifying" | "paid" | "pending" | "error">(
    "verifying"
  )
  const [message, setMessage] = React.useState("Verifying your Stripe payment with our server...")
  const [order, setOrder] = React.useState<Order | null>(null)

  const verify = React.useCallback(async () => {
    if (!sessionId) {
      setStatus("error")
      setMessage("Missing Stripe Checkout session ID.")
      return
    }
    setStatus("verifying")
    try {
      const res = await verifyStripePayment(sessionId)
      setOrder(res.order)
      if (res.verified) {
        setStatus("paid")
        setMessage(
          res.alreadyProcessed
            ? "Your payment was already verified and your order is confirmed!"
            : "Payment verified! Your order has been confirmed."
        )
      } else {
        setStatus("pending")
        setMessage(
          `Stripe reports payment status: ${res.paymentStatus}. You can check again in a moment.`
        )
      }
    } catch (err) {
      // Do NOT clear session or tokens on verification failure
      setStatus("error")
      setMessage(
        err instanceof Error
          ? err.message
          : "Temporary verification error. Your session is safe—please retry."
      )
    }
  }, [sessionId])

  React.useEffect(() => {
    verify()
  }, [verify])

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <Card className="border-border/80 shadow-lg">
        <CardContent className="space-y-5 p-8 text-center">
          {status === "verifying" && (
            <>
              <Loader2 className="mx-auto size-12 animate-spin text-primary" />
              <h1 className="font-display text-2xl font-bold">Verifying Payment...</h1>
            </>
          )}
          {status === "paid" && (
            <>
              <CheckCircle2 className="mx-auto size-14 text-emerald-500" />
              <h1 className="font-display text-2xl font-bold">Payment Confirmed!</h1>
            </>
          )}
          {(status === "pending" || status === "error") && (
            <>
              <AlertCircle className="mx-auto size-14 text-amber-500" />
              <h1 className="font-display text-2xl font-bold">
                {status === "pending" ? "Payment Pending" : "Verification Issue"}
              </h1>
            </>
          )}

          <p className="text-sm text-muted-foreground">{message}</p>

          {order && (
            <div className="rounded-2xl bg-muted/50 p-4 text-left text-sm">
              <p className="font-semibold">{order.listingSnapshot?.title}</p>
              <p className="text-muted-foreground">
                Amount: <strong>৳{Number(order.amount).toLocaleString()}</strong> • Status:{" "}
                <span className="capitalize">{order.status}</span>
              </p>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {(status === "pending" || status === "error") && (
              <Button onClick={verify} variant="outline">
                <RefreshCw className="mr-2 size-4" /> Retry Verification
              </Button>
            )}
            <Link href={orderId ? `/dashboard/user/orders/${orderId}` : "/dashboard/user/orders"}>
              <Button className="bg-purple-gradient text-white">View My Orders</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center">Loading...</div>}>
      <PaymentSuccessContent />
    </Suspense>
  )
}
