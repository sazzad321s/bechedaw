"use client"

import * as React from "react"
import { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Loader2, RefreshCw, XCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "@/components/ui/toast"
import { retryOrderPayment } from "@/lib/api/marketplace"

function PaymentCancelContent() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get("order_id")
  const [retrying, setRetrying] = React.useState(false)

  async function handleRetry() {
    if (!orderId) return
    setRetrying(true)
    try {
      const res = await retryOrderPayment(orderId)
      window.location.href = res.checkoutUrl
    } catch (err) {
      toast.add({
        title: "Cannot retry payment",
        description: err instanceof Error ? err.message : "Order may no longer be eligible",
        type: "error",
      })
      setRetrying(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <Card className="border-border/80 shadow-lg">
        <CardContent className="space-y-5 p-8 text-center">
          <XCircle className="mx-auto size-14 text-amber-500" />
          <h1 className="font-display text-2xl font-bold">Payment Cancelled</h1>
          <p className="text-sm text-muted-foreground">
            You cancelled the Stripe Checkout session. Your account remains signed in and no
            payment was charged.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {orderId && (
              <Button
                onClick={handleRetry}
                disabled={retrying}
                className="bg-purple-gradient text-white"
              >
                {retrying ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <RefreshCw className="mr-2 size-4" />
                )}
                Retry Payment
              </Button>
            )}
            <Link href="/dashboard/user/orders">
              <Button variant="outline">Go to My Orders</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center">Loading...</div>}>
      <PaymentCancelContent />
    </Suspense>
  )
}
