"use client"

import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { adminFetchTransactions } from "@/lib/api/marketplace"
import type { PaymentRecord } from "@/types/marketplace"

export default function AdminTransactionsPage() {
  const [items, setItems] = React.useState<PaymentRecord[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    adminFetchTransactions()
      .then(setItems)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Skeleton className="h-64 rounded-2xl" />

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Transactions</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No transactions yet.</p>
        ) : (
          <div className="space-y-3">
            {items.map((t) => (
              <div
                key={t._id}
                className="flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <p className="font-semibold">{t.listingTitle || "Marketplace Order"}</p>
                  <p className="font-mono text-xs text-muted-foreground">
                    Tx: {t.transactionId || t.stripeSessionId || t._id}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Buyer: {t.buyerName} • Seller: {t.sellerName} • Method: {t.method}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">৳{Number(t.amount).toLocaleString()}</span>
                  <Badge
                    variant={t.status === "paid" ? "default" : "secondary"}
                    className="capitalize"
                  >
                    {t.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
